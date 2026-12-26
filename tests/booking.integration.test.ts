import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Database } from '@/server/db'
import { bookings, classSeats, passes, passUses } from '@/server/db/schema'
import { temporaryDb } from './helpers'
import { studioFixture } from './studio-fixture'

const context = vi.hoisted(() => ({
  db: null as Database | null,
  session: null as { user: { id: string; role: string; banned: boolean } } | null,
}))
vi.mock('@/server/db', () => ({ getDb: async () => context.db! }))
vi.mock('@/server/auth/admin', () => ({ getAdminServerSession: async () => context.session }))

import { sampleFiles, seedStudio } from '../scripts/seed/studio'
import { addDays, momentOf } from '@/lib/booking'
import type { MemberKey } from '@/lib/studio'
import { bookingRepository } from '@/server/repository'
import { adminBooking } from '@/services/admin/api/booking'
import { adminMedia } from '@/services/admin/api/media'
import { adminMember } from '@/services/admin/api/member'
import { adminStudio } from '@/services/admin/api/studio'
import { adminTeacher } from '@/services/admin/api/teacher'
import { adminTimetable } from '@/services/admin/api/timetable'
import { booking } from '@/services/app/api/booking'
import { studio } from '@/services/app/api/studio'

const BASE = 'https://assets.invalid'
const uploads = Object.fromEntries(sampleFiles().map((file) => [file, BASE + file]))
/** 월요일 아침 9시. 이날부터 두 주를 받는다. */
const TODAY = '2026-12-28'
const day = (offset: number) => addDays(TODAY, offset)
const setNow = (date: string, time: string) => vi.setSystemTime(new Date(`${date}T${time}:00+09:00`))
const START = { 아침: 600, 옆방: 600, 저녁: 1140, 일대일: 1200 } as const
type Lesson = keyof typeof START

let close: () => void
let ids: Record<string, string>
let phone = 0

/** 횟수권을 가진 새 회원 */
async function person(product = 'ten', name = '김결'): Promise<MemberKey & { id: string }> {
  // 한 번호로 보낼 수 있는 횟수에 걸리지 않게 번호를 바꾼다.
  const number = `010-0000-${String(++phone).padStart(4, '0')}`
  const id = await adminMember.create(name, number)
  await adminMember.issue(id, product)
  return { id, phone: number, code: (await adminMember.find(id))!.passes[0].code }
}
const people = (count: number, product?: string) => Promise.all(Array.from({ length: count }, () => person(product)))
const classId = (lesson: Lesson, on: string) => ids[`${lesson}-${new Date(`${on}T00:00:00Z`).getUTCDay()}`]
const book = ({ code, phone: number }: MemberKey, lesson: Lesson = '저녁', on = day(3), wait = false) =>
  booking.book({ key: { code, phone: number }, classId: classId(lesson, on), day: on, start: START[lesson], wait })
const key = ({ code, phone: number }: MemberKey) => ({ code, phone: number })
const mine = async (who: MemberKey) => (await booking.open(key(who)))!
const left = async (who: MemberKey) => (await mine(who)).passes.reduce((sum, pass) => sum + pass.count - pass.used, 0)
const seats = async () => context.db!.select().from(classSeats)
const uses = async () => context.db!.select().from(passUses)
const session = async (lesson: Lesson = '저녁', on = day(3)) => (await adminBooking.day(on)).sessions.find(({ id }) => id === classId(lesson, on))!
const failed = (results: PromiseSettledResult<unknown>[]) => results.flatMap((result) => (result.status === 'rejected' ? [String(result.reason)] : []))
/** 자리마다 예약이 하나, 횟수마다 예약이 하나씩 짝이 맞는지 본다. */
async function balanced() {
  const [rows, seatRows, useRows] = [await context.db!.select().from(bookings), await seats(), await uses()]
  const seated = rows.filter(({ status }) => status === 'booked' || status === 'attended' || status === 'missed').map(({ id }) => id).sort()
  const paid = rows.filter(({ status, returned }) => status !== 'waiting' && !(status === 'cancelled' && returned)).map(({ id }) => id).sort()
  expect(seatRows.map(({ bookingId }) => bookingId).sort()).toEqual(seated)
  expect(useRows.map(({ bookingId }) => bookingId).sort()).toEqual(paid)
}

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] })
  setNow(TODAY, '09:00')
  const temporary = await temporaryDb()
  context.db = temporary.db
  context.session = { user: { id: 'admin', role: 'admin', banned: false } }
  close = temporary.close
  vi.stubEnv('COMWIT_STORAGE_PUBLIC_BASE_URL', BASE)
  await seedStudio(uploads, studioFixture)
  const { classes } = await studio.find()
  ids = Object.fromEntries(classes.map((item) => [`${item.lessonId}-${item.weekday}`, item.id]))
})
afterEach(async () => {
  await balanced()
  close()
  vi.useRealTimers()
  vi.unstubAllEnvs()
})

describe('정원', () => {
  it('두 자리에 여덟 명이 동시에 와도 두 명만 되고, 못 한 사람의 횟수는 그대로다', async () => {
    const all = await people(8)
    const results = await Promise.allSettled(all.map((who) => book(who)))
    expect(results.filter(({ status }) => status === 'fulfilled')).toHaveLength(2)
    for (const reason of failed(results)) expect(reason).toContain('방금 자리가 다 찼어요')
    expect((await seats()).map(({ seat }) => seat).sort()).toEqual([1, 2])
    expect(await uses()).toHaveLength(2)
    expect((await Promise.all(all.map(left))).sort((a, b) => a - b)).toEqual([9, 9, 10, 10, 10, 10, 10, 10])
    expect(await context.db!.select().from(bookings)).toHaveLength(2)
  })
  it('화면 검사를 모두 지나친 뒤에도 DB 가 정원을 넘기지 않는다', async () => {
    const all = await people(5)
    const rows = await Promise.all(all.map(async (who) => ({ who, pass: (await mine(who)).passes[0] })))
    const made = await Promise.all(
      rows.map(({ who, pass }) =>
        bookingRepository.book({ classId: classId('저녁', day(3)), memberId: who.id, passId: pass.id, day: day(3), startsAt: momentOf(day(3), 1140), minutes: 50, lesson: '저녁', teacher: '가강사', kind: 'group' }),
      ),
    )
    expect(made.filter((one) => 'id' in one)).toHaveLength(2)
    expect(made.filter((one) => 'refused' in one)).toEqual([{ refused: 'full' }, { refused: 'full' }, { refused: 'full' }])
  })
  it('날마다 따로 세고, 취소한 자리는 다시 쓴다', async () => {
    const [a, b, c] = await people(3)
    const first = await book(a)
    await book(b)
    await expect(book(c)).rejects.toThrow('다 찼어요')
    await expect(book(c, '저녁', day(4))).resolves.toMatchObject({ status: 'booked' })
    await booking.cancel(key(a), first.id)
    await expect(book(c)).resolves.toBeTruthy()
    expect((await session()).left).toBe(0)
  })
  it('정원을 줄이면 줄인 만큼 비기 전에는 받지 않고, 늘리면 대기한 분이 올라온다', async () => {
    const [a, b, c, d] = await people(4)
    const first = await book(a, '아침')
    await book(b, '아침')
    const [row] = (await adminTimetable.find()).classes.filter(({ id }) => id === classId('아침', day(3)))
    const { id, ...value } = row
    await adminTimetable.save(id, { ...value, capacity: 1 })
    await booking.cancel(key(a), first.id)
    await expect(book(c, '아침')).rejects.toThrow('다 찼어요')
    const waiting = await book(c, '아침', day(3), true)
    await book(d, '아침', day(3), true)
    await adminTimetable.save(id, { ...value, capacity: 2 })
    expect((await mine(c)).bookings).toMatchObject([{ id: waiting.id, status: 'booked', promoted: true, place: null }])
    expect((await mine(d)).bookings).toMatchObject([{ status: 'waiting', place: 1 }])
  })
})

describe('같은 회원의 중복', () => {
  it('같은 수업을 여러 번 눌러도 한 자리와 1회만 쓴다', async () => {
    const who = await person()
    const results = await Promise.allSettled(Array.from({ length: 6 }, () => book(who)))
    expect(results.filter(({ status }) => status === 'fulfilled')).toHaveLength(1)
    for (const reason of failed(results)) expect(reason).toContain('같은 시각에 이미')
    expect(await left(who)).toBe(9)
  })
  it('같은 시각의 다른 수업과 대기도 막고, 다른 시각은 받는다', async () => {
    const [who, a, b, c] = await people(4)
    await book(who, '아침')
    await expect(book(who, '옆방')).rejects.toThrow('같은 시각에 이미')
    for (const other of [a, b, c]) await book(other, '옆방')
    await expect(book(who, '옆방', day(3), true)).rejects.toThrow('같은 시각에 이미')
    await expect(book(who, '저녁')).resolves.toBeTruthy()
  })
  it('횟수권이 두 장이어도 한 회원으로 본다. 기한이 가까운 것부터 쓴다', async () => {
    const who = await person('ten')
    await adminMember.issue(who.id, 'two')
    const second = (await adminMember.find(who.id))!.passes.find(({ name }) => name === '그룹 2회')!
    const made = await book(who)
    expect(made.passId).toBe(second.id)
    await expect(book({ code: second.code, phone: who.phone })).rejects.toThrow('같은 시각에 이미')
  })
  it('취소한 뒤에는 같은 수업을 다시 예약한다', async () => {
    const who = await person()
    const made = await book(who)
    await booking.cancel(key(who), made.id)
    await expect(book(who)).resolves.toMatchObject({ status: 'booked' })
    expect(await left(who)).toBe(9)
  })
})

describe('횟수', () => {
  it('남은 횟수보다 많은 예약이 동시에 와도 남은 만큼만 된다', async () => {
    const who = await person('two')
    const results = await Promise.allSettled([1, 2, 3, 4, 5].map((offset) => book(who, '아침', day(offset))))
    expect(results.filter(({ status }) => status === 'fulfilled')).toHaveLength(2)
    for (const reason of failed(results)) expect(reason).toMatch(/횟수를 모두 썼어요|남은 횟수가 없어요/)
    expect(await left(who)).toBe(0)
  })
  it('기한 안에 취소하면 1회가 돌아와 다시 쓸 수 있다', async () => {
    const who = await person('two')
    const first = await book(who, '저녁', day(1))
    await book(who, '저녁', day(2))
    await expect(book(who, '저녁', day(3))).rejects.toThrow('남은 횟수가 없어요')
    // 내일 저녁 7시 수업이라 내일 아침 7시까지가 기한이다.
    setNow(day(1), '07:00')
    expect(await booking.cancel(key(who), first.id)).toMatchObject({ status: 'cancelled', returned: true })
    expect(await left(who)).toBe(1)
    await expect(book(who, '저녁', day(3))).resolves.toBeTruthy()
  })
  it('기한이 1분이라도 지나면 자리만 비고 1회는 돌아오지 않는다', async () => {
    const [who, other] = await people(2)
    const made = await book(who, '저녁', day(1))
    setNow(day(1), '07:01')
    expect(await booking.cancel(key(who), made.id)).toMatchObject({ status: 'cancelled', returned: false })
    expect([await left(who), (await seats()).length]).toEqual([9, 0])
    await expect(book(other, '저녁', day(1))).resolves.toBeTruthy()
  })
  it('취소를 동시에 두 번 눌러도 1회만 돌아온다', async () => {
    const who = await person()
    await book(who, '저녁', day(1))
    const made = await book(who)
    const results = await Promise.allSettled([booking.cancel(key(who), made.id), booking.cancel(key(who), made.id), adminBooking.cancel(made.id, false)])
    expect(results.filter(({ status }) => status === 'fulfilled')).toHaveLength(1)
    const [row] = (await mine(who)).bookings.filter(({ id }) => id === made.id)
    expect(await left(who)).toBe(row.returned ? 9 : 8)
  })
  it('시작한 수업과 남의 예약은 취소하지 못한다', async () => {
    const [who, other] = await people(2)
    const made = await book(who, '저녁', day(1))
    await expect(booking.cancel(key(other), made.id)).rejects.toThrow('찾지 못했어요')
    setNow(day(1), '19:00')
    await expect(booking.cancel(key(who), made.id)).rejects.toThrow('시작한 수업')
  })
  it('기한이 지난 날, 다른 종류의 수업, 멈춘 횟수권은 받지 않는다', async () => {
    const [group, solo] = [await person('ten'), await person('solo')]
    await expect(book(group, '일대일')).rejects.toThrow('쓸 횟수권이 없어요')
    await expect(book(solo, '저녁')).rejects.toThrow('쓸 횟수권이 없어요')
    await expect(book(solo, '일대일')).resolves.toBeTruthy()
    const [pass] = (await adminMember.find(group.id))!.passes
    await adminMember.editPass(pass.id, { count: 10, endsOn: day(2), status: 'active', note: '' })
    await expect(book(group, '저녁', day(3))).rejects.toThrow('기한 밖')
    await expect(book(group, '저녁', day(2))).resolves.toBeTruthy()
    await adminMember.editPass(pass.id, { count: 10, endsOn: day(9), status: 'stopped', note: '' })
    await expect(book(group, '저녁', day(4))).rejects.toThrow('이용 중지')
  })
})

it('강사 사진을 등록하고 제거해도 담당 수업과 소개를 유지한다', async () => {
  const [{ id, ...teacher }] = await adminTeacher.findAll()
  const before = await studio.find()
  expect(teacher.photo).toBeNull()
  const photo = before.studio.hero.mobileImage
  await adminTeacher.save(id, { ...teacher, photo })
  expect((await studio.find()).teachers.find((row) => row.id === id)?.photo).toEqual(photo)
  await adminTeacher.save(id, { ...teacher, photo: null })
  expect(await studio.find()).toEqual(before)
})

describe('대기', () => {
  async function fullClass() {
    const [a, b, c, d, e] = await people(5)
    const [first, second] = [await book(a), await book(b)]
    return { a, b, c, d, e, first, second }
  }
  it('다 찬 수업에만 정해 둔 인원까지 받고, 횟수는 아직 쓰지 않는다', async () => {
    const who = await person()
    await expect(book(who, '저녁', day(3), true)).rejects.toThrow('자리가 남아')
    const { c, d, e } = await fullClass()
    expect(await book(c, '저녁', day(3), true)).toMatchObject({ status: 'waiting' })
    await book(d, '저녁', day(3), true)
    await expect(book(e, '저녁', day(3), true)).rejects.toThrow('대기 인원도 마감')
    expect([(await mine(c)).bookings[0].place, (await mine(d)).bookings[0].place, await left(c)]).toEqual([1, 2, 10])
  })
  it('자리가 나면 순서대로 예약으로 바뀌고 그때 1회를 쓴다', async () => {
    const { a, b, c, d, first, second } = await fullClass()
    await book(c, '저녁', day(3), true)
    await book(d, '저녁', day(3), true)
    await booking.cancel(key(a), first.id)
    expect((await mine(c)).bookings[0]).toMatchObject({ status: 'booked', promoted: true })
    expect([await left(c), await left(d), (await mine(d)).bookings[0].place]).toEqual([9, 10, 1])
    await booking.cancel(key(b), second.id)
    expect((await mine(d)).bookings[0].status).toBe('booked')
  })
  it('두 자리가 동시에 비어도 두 명이 한 자리씩 올라온다', async () => {
    const { a, b, c, d, first, second } = await fullClass()
    await book(c, '저녁', day(3), true)
    await book(d, '저녁', day(3), true)
    await Promise.all([booking.cancel(key(a), first.id), booking.cancel(key(b), second.id)])
    expect([(await mine(c)).bookings[0].status, (await mine(d)).bookings[0].status]).toEqual(['booked', 'booked'])
    expect(await seats()).toHaveLength(2)
  })
  it('횟수가 없어진 사람은 건너뛰고 다음 사람이 올라온다', async () => {
    const { a, d, first } = await fullClass()
    const poor = await person('two')
    await book(poor, '저녁', day(3), true)
    await book(d, '저녁', day(3), true)
    await book(poor, '아침', day(1))
    await book(poor, '아침', day(2))
    await booking.cancel(key(a), first.id)
    expect((await mine(poor)).bookings.find(({ day: on }) => on === day(3))).toMatchObject({ status: 'waiting', place: 1 })
    expect((await mine(d)).bookings[0].status).toBe('booked')
  })
  it('취소 기한이 지나 비면 대기한 분을 올리지 않고 빈자리로 연다', async () => {
    const { a, c, first } = await fullClass()
    await book(c, '저녁', day(3), true)
    setNow(day(3), '08:00')
    await booking.cancel(key(a), first.id)
    expect((await mine(c)).bookings[0].status).toBe('waiting')
    expect((await session()).left).toBe(1)
  })
  it('대기를 취소하면 순서가 당겨지고 횟수는 그대로다', async () => {
    const { c, d } = await fullClass()
    const waiting = await book(c, '저녁', day(3), true)
    await book(d, '저녁', day(3), true)
    expect(await booking.cancel(key(c), waiting.id)).toMatchObject({ returned: true })
    expect([await left(c), (await mine(d)).bookings[0].place]).toEqual([10, 1])
  })
})

describe('본인 확인과 공개 범위', () => {
  it('번호와 전화번호가 모두 맞아야 열리고, 소문자와 붙여 쓴 번호도 알아본다', async () => {
    const who = await person()
    expect(await booking.open({ code: who.code.toLowerCase().replace('-', ''), phone: who.phone.replaceAll('-', '') })).toMatchObject({ name: '김결' })
    expect(await booking.open({ code: who.code, phone: '010-9999-9999' })).toBeNull()
    await expect(book({ code: 'AAAA-AAAA', phone: who.phone })).rejects.toThrow('다시 확인')
  })
  it('전화번호만 아는 사람이 신청해도 그 회원의 이름, 예약, 횟수권을 볼 수 없다', async () => {
    const who = await person()
    await book(who)
    const asked = await booking.request({ productId: 'ten', name: '모르는 사람', phone: who.phone, agreed: true })
    const stranger = { code: asked.code, phone: who.phone }
    expect(asked.status).toBe('requested')
    expect(await booking.open(stranger)).toEqual({ name: '', passes: [expect.objectContaining({ id: asked.id })], bookings: [] })
    await expect(book(stranger, '저녁', day(5))).rejects.toThrow('센터에서 확인하면')
    expect((await adminMember.find(who.id))!.name).toBe('김결')
  })
  it('공개 시간표에는 수만 있고 누가 예약했는지 나오지 않는다', async () => {
    const who = await person('ten', '비밀회원')
    await book(who)
    const { counts } = await booking.week()
    expect(counts).toEqual([{ classId: classId('저녁', day(3)), day: day(3), taken: 1, waiting: 0, closed: null }])
    expect(JSON.stringify([counts, await studio.find()])).not.toContain('비밀회원')
  })
  it('지난 날, 너무 먼 날, 바뀐 시각, 요일이 다른 수업을 거절한다', async () => {
    const who = await person()
    await expect(book(who, '저녁', day(-1))).rejects.toThrow('이미 지난 수업')
    await expect(book(who, '저녁', day(14))).rejects.toThrow('아직 예약 기간')
    await expect(booking.book({ key: key(who), classId: classId('저녁', day(3)), day: day(3), start: 1145, wait: false })).rejects.toThrow('시간표가 바뀌었어요')
    await expect(booking.book({ key: key(who), classId: classId('저녁', day(3)), day: day(4), start: 1140, wait: false })).rejects.toThrow('없는 수업')
    setNow(TODAY, '18:31')
    await expect(book(who, '저녁', day(0))).rejects.toThrow('예약을 마감')
  })
  it('신청에는 동의가 필요하고, 한 번호로 한 시간에 세 번까지만 받는다', async () => {
    const input = { productId: 'two', name: '김결', phone: '010-1111-1111', agreed: true as const }
    await expect(booking.request({ ...input, agreed: false as true })).rejects.toThrow('개인정보')
    await expect(booking.request({ ...input, productId: 'none' })).rejects.toThrow('팔지 않는')
    for (let count = 0; count < 3; count += 1) await booking.request(input)
    await expect(booking.request(input)).rejects.toThrow('전화로 문의')
  })
})

describe('관리자', () => {
  it('로그인하지 않으면 아무것도 읽거나 쓰지 못한다', async () => {
    const who = await person()
    const made = await book(who)
    const [content, [teacher], table, { passes: cards }] = [await adminStudio.find(), await adminTeacher.findAll(), await adminTimetable.find(), (await adminMember.find(who.id))!]
    const [{ id: rowId, ...row }] = table.classes
    for (const user of [null, { id: 'x', role: 'user', banned: false }, { id: 'x', role: 'admin', banned: true }]) {
      context.session = user && { user }
      for (const work of [
        () => adminBooking.day(day(3)), () => adminBooking.mark(made.id, 'booked', 'attended'), () => adminBooking.cancel(made.id, true), () => adminBooking.close(rowId, day(3), ''),
        () => adminBooking.reopen(rowId, day(3)), () => adminBooking.add({ classId: rowId, day: day(3), memberId: who.id, wait: false }),
        () => adminTimetable.find(), () => adminTimetable.save(rowId, row), () => adminTimetable.remove(rowId),
        () => adminMember.findAll('', { page: 1, limit: 10 }), () => adminMember.find(who.id), () => adminMember.requests(), () => adminMember.create('가', '010-0000-0000'),
        () => adminMember.update(who.id, { name: '가', note: '' }), () => adminMember.remove(who.id), () => adminMember.issue(who.id, 'ten'), () => adminMember.approve(cards[0].id),
        () => adminMember.decline(cards[0].id), () => adminMember.editPass(cards[0].id, { count: 1, endsOn: day(1), status: 'active', note: '' }),
        () => adminTeacher.findAll(), () => adminTeacher.save(teacher.id, teacher), () => adminTeacher.reorder([teacher.id]),
        () => adminStudio.find(), () => adminStudio.save(content), () => adminMedia.prepare('image/webp'),
      ])
        await expect(work()).rejects.toThrow('관리자 로그인이 필요해요.')
    }
    context.session = { user: { id: 'admin', role: 'admin', banned: false } }
  })
  it('돈을 받고 열어 준 날부터 기한을 세고, 그때부터 예약할 수 있다', async () => {
    const asked = await booking.request({ productId: 'two', name: '새 회원', phone: '01022223333', agreed: true })
    const who = { code: asked.code, phone: '010-2222-3333' }
    expect(await adminMember.requests()).toMatchObject([{ id: asked.id, memberName: '새 회원' }])
    setNow(day(2), '10:00')
    await adminMember.approve(asked.id)
    expect((await mine(who)).passes[0]).toMatchObject({ status: 'active', startsOn: day(2), endsOn: day(31) })
    await expect(adminMember.approve(asked.id)).rejects.toThrow('이미 확인')
    await expect(adminMember.decline(asked.id)).rejects.toThrow('이미 확인')
    await expect(book(who, '저녁', day(4))).resolves.toBeTruthy()
  })
  it('이날만 쉬면 기한이 지난 예약까지 모두 횟수를 돌려주고, 다른 날은 그대로다', async () => {
    const [a, b, c] = await people(3)
    await book(a)
    await book(b)
    await book(c, '저녁', day(3), true)
    await book(a, '저녁', day(4))
    setNow(day(3), '15:00')
    expect(await adminBooking.close(classId('저녁', day(3)), day(3), '강사 교육')).toBe(3)
    expect([await left(a), await left(b), await left(c)]).toEqual([9, 10, 10])
    await expect(book(b)).rejects.toThrow('강사 교육')
    expect((await booking.week()).counts.find(({ day: on }) => on === day(3))).toMatchObject({ closed: '강사 교육', taken: 0 })
    await adminBooking.reopen(classId('저녁', day(3)), day(3))
    await expect(book(b)).resolves.toBeTruthy()
  })
  it('예약과 휴강이 동시에 와도 휴강한 수업에 예약이 남지 않는다', async () => {
    const all = await people(2)
    await Promise.allSettled([...all.map((who) => book(who)), adminBooking.close(classId('저녁', day(3)), day(3), '')])
    expect((await session()).roster.filter(({ status }) => status === 'booked')).toEqual([])
    expect(await seats()).toEqual([])
  })
  it('기한이 지난 뒤에도 돌려줄지 고르고, 대기한 분을 올린다', async () => {
    const [a, b, c] = await people(3)
    const [first, second] = [await book(a), await book(b)]
    await book(c, '저녁', day(3), true)
    expect(await adminBooking.cancel(first.id, true)).toBe(1)
    setNow(day(3), '18:00')
    expect(await adminBooking.cancel(second.id, false)).toBe(0)
    expect([await left(a), await left(b), await left(c)]).toEqual([10, 9, 9])
    expect((await session()).roster.map(({ memberName, status }) => [memberName, status])).toContainEqual(['김결', 'booked'])
  })
  it('전화로 받은 예약을 마감 뒤에도 넣지만 정원과 횟수는 똑같이 지킨다', async () => {
    const [a, b, c] = await people(3)
    setNow(day(3), '18:50')
    const add = (memberId: string, wait = false) => adminBooking.add({ classId: classId('저녁', day(3)), day: day(3), memberId, wait })
    await add(a.id)
    await expect(add(a.id)).rejects.toThrow('같은 시각에 이미')
    await add(b.id)
    await expect(add(c.id)).rejects.toThrow('다 찼어요')
    await add(c.id, true)
    expect((await session()).roster.map(({ status }) => status)).toEqual(['booked', 'booked', 'waiting'])
  })
  it('출석과 결석을 적고 되돌린다. 보던 상태가 아니면 거절한다', async () => {
    const who = await person()
    const made = await book(who)
    await adminBooking.mark(made.id, 'booked', 'missed')
    await expect(adminBooking.mark(made.id, 'booked', 'attended')).rejects.toThrow('그 사이')
    await adminBooking.mark(made.id, 'missed', 'attended')
    await expect(booking.cancel(key(who), made.id)).rejects.toThrow('이미 끝났거나')
    expect(await left(who)).toBe(9)
  })
  it('예약이 남은 수업은 요일과 시각을 바꾸거나 뺄 수 없고, 강사는 바꿀 수 있다', async () => {
    const who = await person()
    await book(who, '아침')
    const { classes, teachers } = await adminTimetable.find()
    const { id, ...value } = classes.find((item) => item.id === classId('아침', day(3)))!
    await expect(adminTimetable.save(id, { ...value, start: 660 })).rejects.toThrow('예약이 있어요')
    await expect(adminTimetable.remove(id)).rejects.toThrow('예약이 있어요')
    const other = teachers.find((teacher) => teacher.id !== value.teacherId)!
    await expect(adminTimetable.save(id, { ...value, teacherId: other.id })).rejects.toThrow('다른 수업이 있어요')
    await adminTimetable.remove(classId('옆방', day(3)))
    await adminTimetable.save(id, { ...value, teacherId: other.id })
    expect((await mine(who)).bookings[0].teacher).toBe(other.name)
    await adminBooking.close(id, day(3), '')
    await adminTimetable.remove(id)
    expect((await studio.find()).classes.some((item) => item.id === id)).toBe(false)
  })
  it('새 수업을 넣으면 바로 예약을 받는다', async () => {
    const { classes, teachers } = await adminTimetable.find()
    await adminTimetable.save(null, { weekday: 4, start: 840, lessonId: '저녁', teacherId: teachers[0].id, capacity: 1 })
    const added = (await adminTimetable.find()).classes.find(({ start }) => start === 840)!
    expect(classes).toHaveLength(28)
    const [a, b] = await people(2)
    const input = { classId: added.id, day: day(3), start: 840, wait: false }
    await booking.book({ key: key(a), ...input })
    await expect(booking.book({ key: key(b), ...input })).rejects.toThrow('다 찼어요')
  })
  it('쓴 횟수보다 적게 줄이지 못하고, 회원은 남은 예약이 없을 때만 완전히 지운다', async () => {
    const who = await person()
    const made = await book(who)
    await book(who, '저녁', day(4))
    const [pass] = (await adminMember.find(who.id))!.passes
    await expect(adminMember.editPass(pass.id, { count: 1, endsOn: day(9), status: 'active', note: '' })).rejects.toThrow('이미 2회')
    await expect(adminMember.remove(who.id)).rejects.toThrow('예약이 있어요')
    await booking.cancel(key(who), made.id)
    setNow(day(5), '09:00')
    await adminMember.remove(who.id)
    expect([await adminMember.find(who.id), await context.db!.select().from(passes), await context.db!.select().from(bookings), await uses()]).toEqual([null, [], [], []])
  })
  it('예약이 남은 날은 쉬는 날로 바꿀 수 없고, 시간표에 있는 수업은 지울 수 없다', async () => {
    const who = await person()
    await book(who)
    const content = await adminStudio.find()
    const rest = { ...content, hours: { ...content.hours, closures: [{ day: day(3), name: '공사' }] } }
    await expect(adminStudio.save(rest)).rejects.toThrow('예약이 있어요')
    await adminBooking.close(classId('저녁', day(3)), day(3), '')
    await adminStudio.save(rest)
    await expect(book(who, '아침')).rejects.toThrow('공사')
    await expect(adminStudio.save({ ...rest, lessons: content.lessons.slice(1) })).rejects.toThrow('시간표에 있어요')
    await expect(adminStudio.save({ ...rest, hero: { ...content.hero, image: { ...content.hero.image, url: 'https://other.invalid/a.webp' } } })).rejects.toThrow('올린 사진만')
  })
  it('강사를 더하고 차례를 바꾼다. 수업이 있는 강사는 숨길 수 없다', async () => {
    const list = await adminTeacher.findAll()
    const { id, ...na } = list[1]
    await adminTeacher.reorder([id, list[0].id])
    await adminTeacher.save(null, { ...na, name: '다강사' })
    expect((await studio.find()).teachers.map(({ name }) => name)).toEqual(['나강사', '가강사', '다강사'])
    await expect(adminTeacher.save(id, { ...na, active: false })).rejects.toThrow('시간표에 이 강사')
  })
})
