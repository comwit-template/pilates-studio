import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { sampleFiles } from '../scripts/seed/studio'
import { openDays, passLeft } from '@/lib/booking'
import { classSchema, daySessions, nextSessions, studioSchema, teacherSchema } from '@/lib/studio'
import { SAMPLE_KEY, sampleBooking, sampleData, sampleStudioApi, sampleWeek } from '@/lib/sample-studio'
import { SETUP_PROMPT } from '@/lib/setup-prompt'

const { studio, teachers, classes } = sampleData
/** 한 해 동안 며칠 간격으로 여러 시각에 열어 본다. */
const openings = Array.from({ length: 53 }, (_, index) => new Date(Date.parse('2026-12-24T00:30:00Z') + index * 7.13 * 86_400_000))

describe('견본', () => {
  it('관리자 입력 한도 안에 있다', () => {
    expect(studioSchema.safeParse(studio).error).toBeUndefined()
    for (const { slug, ...teacher } of teachers) expect(teacherSchema.safeParse(teacher).error, slug).toBeUndefined()
    for (const { slug, ...item } of classes) expect(classSchema.safeParse(item).error, slug).toBeUndefined()
  })
  it('쓰는 사진이 모두 있다', () => {
    expect(sampleFiles().filter((file) => !existsSync(`public${file}`))).toEqual([])
  })
  it('시간표의 수업과 강사가 모두 있고, 한 강사가 같은 때 두 수업을 하지 않는다', () => {
    expect(new Set(classes.map(({ slug }) => slug)).size).toBe(classes.length)
    for (const item of classes) {
      const lesson = studio.lessons.find(({ id }) => id === item.lessonId)
      expect(lesson, item.slug).toBeDefined()
      expect(teachers.some(({ slug }) => slug === item.teacherId), item.slug).toBe(true)
      const clash = classes.filter((other) => other !== item && other.teacherId === item.teacherId && other.weekday === item.weekday && other.start >= item.start && other.start < item.start + lesson!.minutes)
      expect(clash.map(({ slug }) => slug), item.slug).toEqual([])
    }
  })
  it('몸의 변화나 치료를 약속하는 말이 없다', () => {
    const words = JSON.stringify([studio, teachers])
    expect(words.match(/교정|완화|통증이 사라|감량|살이 빠|다이어트|재활|몸매|라인이 예|효과|보장|최고|최초|유일|1위|할인|이벤트|후기/g)).toBeNull()
  })
  it('세팅 프롬프트가 어디서나 같은 글이고, 채울 빈칸이 줄마다 하나씩 있다', () => {
    // 인용 표시와 들여쓰기만 떼고 줄까지 비교한다.
    for (const file of ['README.md', 'AGENTS.md']) expect(readFileSync(file, 'utf8').replaceAll(/^ *> ?/gm, ''), file).toContain(SETUP_PROMPT)
    expect(SETUP_PROMPT.length).toBeLessThanOrEqual(1000)
    const blanks = SETUP_PROMPT.split('\n').filter((line) => line.endsWith(':')).length
    expect(blanks).toBeGreaterThanOrEqual(5)
    expect(blanks).toBeLessThanOrEqual(8)
  })
})

describe('견본 예약 현황', () => {
  it('언제 열어도 가까운 수업 세 줄이 있고, 두 주 안에 남은 수업과 다 찬 수업이 함께 있다', async () => {
    const view = await sampleStudioApi.find()
    for (const now of openings) {
      const week = sampleWeek(now)
      const all = openDays(week.now, studio.booking).flatMap((day) => daySessions(view, week, day))
      expect(nextSessions(view, week, 3), now.toISOString()).toHaveLength(3)
      expect(all.filter(({ state }) => state === 'open').length, now.toISOString()).toBeGreaterThan(5)
      expect(all.some(({ state }) => state === 'full'), now.toISOString()).toBe(true)
      expect(week.counts.every(({ classId, taken }) => taken <= classes.find(({ slug }) => slug === classId)!.capacity)).toBe(true)
    }
  })
  it('같은 회차는 언제 봐도 자리가 같다', () => {
    const [early, late] = [sampleWeek(new Date('2026-12-24T00:00:00Z')), sampleWeek(new Date('2026-12-30T00:00:00Z'))]
    for (const count of late.counts) {
      const same = early.counts.find(({ classId, day }) => classId === count.classId && day === count.day)
      if (same) expect(count.taken).toBe(same.taken)
    }
  })
  it('남은 자리를 적는 화면이 모두 같은 함수를 쓴다', () => {
    for (const file of ['home/today-lines.tsx', 'home/week-lines.tsx', 'timetable/week-grid.tsx', 'timetable/day-list.tsx']) {
      const text = readFileSync(`src/services/app/page/${file}`, 'utf8')
      expect(text, file).toContain('seatText(session)')
      expect(text, file).not.toMatch(/'만석'|'마감'|'휴강'/)
    }
  })
})

describe('견본 예약', () => {
  it('브라우저 저장이 막혀도 예약, 중복 막기, 취소, 대기, 신청이 이어진다', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-28T00:00:00Z'))
    try {
      const view = await sampleStudioApi.find()
      const sessions = async () => {
        const week = await sampleBooking.week()
        const { bookings } = (await sampleBooking.open(SAMPLE_KEY))!
        return openDays(week.now, studio.booking).slice(2).flatMap((day) => daySessions(view, week, day, bookings)).filter(({ lesson }) => lesson.kind === 'group')
      }
      const left = async () => (await sampleBooking.open(SAMPLE_KEY))!.passes.map(passLeft)
      const [before] = await left()
      const target = (await sessions()).find(({ state }) => state === 'open')!
      const input = { key: SAMPLE_KEY, classId: target.id, day: target.day, start: target.start, wait: false }
      const made = await sampleBooking.book(input)
      await expect(sampleBooking.book(input)).rejects.toThrow('같은 시각에 이미')
      expect(await left()).toEqual([before - 1])
      expect((await sessions()).find(({ key }) => key === target.key)).toMatchObject({ left: target.left - 1, mine: { id: made.id } })
      expect(await sampleBooking.cancel(SAMPLE_KEY, made.id)).toMatchObject({ returned: true })
      expect(await left()).toEqual([before])

      const full = (await sessions()).find(({ state, waiting }) => state === 'full' && waiting < studio.booking.waiting)!
      const wait = { key: SAMPLE_KEY, classId: full.id, day: full.day, start: full.start }
      await expect(sampleBooking.book({ ...wait, wait: false })).rejects.toThrow('다 찼어요')
      expect(await sampleBooking.book({ ...wait, wait: true })).toMatchObject({ status: 'waiting', place: full.waiting + 1 })
      expect(await left()).toEqual([before])

      const product = studio.products.at(-1)!
      await sampleBooking.request({ productId: product.id, name: '김결', phone: '01000000000', agreed: true })
      expect(await left()).toEqual([product.count, before])
    } finally {
      vi.useRealTimers()
    }
  })
})
