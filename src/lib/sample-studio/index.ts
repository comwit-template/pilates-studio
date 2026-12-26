import {
  addDays, kstNow, minutesUntil, newCode, noPassReason, openDays, passEnd, returnsUse, sessionProblem, sessionsOn, usablePasses, weekday, type Now, type WeekClass,
} from '@/lib/booking'
import { bookSchema, passRequestSchema, type Booking, type MemberView, type Teacher, type WeekCounts } from '@/lib/studio'
import type { BookingAPI } from '@/services/app/api/booking'
import type { StudioAPI } from '@/services/app/api/studio'
import { classes as classItems, studio, teachers as teacherItems } from './items'
import { keep, readKept, type Kept } from './kept'
import { sampleCounts } from './occupancy'

const teachers: Teacher[] = teacherItems.filter(({ active }) => active).map(({ active: _active, ...teacher }) => ({ ...teacher, id: teacher.slug }))
const classes: WeekClass[] = classItems.map(({ slug, ...item }) => ({ ...item, id: slug }))

/** 테스트, 스토리, `pnpm seed:studio` 가 함께 쓰는 견본 내용 */
export const sampleData = { studio, teachers: teacherItems, classes: classItems }
/** 견본에는 횟수권 한 장이 이미 들어 있다. 받은 사람이 시간표를 바로 눌러 볼 수 있다. */
export const SAMPLE_KEY = { code: 'LONG-LINE', phone: '010-0000-0000' }

export const sampleStudioApi: StudioAPI = {
  find: async () => structuredClone({ studio, teachers, classes }),
}

/** 처음 보는 견본 회원. 그룹 10회권에서 세 번을 썼고 지난 수업 셋이 남아 있다. */
export function sampleMember(now: Now): Kept {
  const product = studio.products.find(({ kind, count }) => kind === 'group' && count > 3) ?? studio.products[0]
  const kind = product?.kind ?? 'group'
  const fits = classes.filter(({ lessonId, capacity }) => capacity > 1 && studio.lessons.find(({ id }) => id === lessonId)?.kind === kind)
  const bookings = Array.from({ length: 24 }, (_, index) => addDays(now.day, -index - 1))
    .flatMap((day) => fits.filter((item) => item.weekday === weekday(day)).slice(-1).map((item) => ({ day, item })))
    .filter((_, index) => index % 4 === 1)
    .slice(0, 3)
    .map(({ day, item }, index): Booking => ({
      ...describe(item), id: `past-${index}`, classId: item.id, day, start: item.start, status: 'attended', passId: 'sample', returned: false, promoted: false, place: null,
    }))
  const startsOn = addDays(now.day, -24)
  return {
    passes: product
      ? [{ id: 'sample', code: SAMPLE_KEY.code, kind, name: product.name, price: product.price, count: product.count, used: bookings.length, uses: bookings.map(({ id }) => id), status: 'active', startsOn, endsOn: passEnd(startsOn, Math.max(product.days, 60)) }]
      : [],
    bookings,
  }
}

const describe = (item: WeekClass) => {
  const lesson = studio.lessons.find(({ id }) => id === item.lessonId)
  return { lesson: lesson?.name ?? '', minutes: lesson?.minutes ?? 0, teacher: teachers.find(({ id }) => id === item.teacherId)?.name ?? '' }
}
const load = (now: Now): Kept => readKept() ?? sampleMember(now)

export function sampleWeek(at = new Date()): WeekCounts {
  const now = kstNow(at)
  const counts = sampleCounts(classes, studio.hours.closures, openDays(now, studio.booking), now)
  for (const { classId, day, status } of readKept()?.bookings ?? []) {
    const count = counts.find((one) => one.classId === classId && one.day === day)
    if (count && status === 'booked') count.taken += 1
    if (count && status === 'waiting') count.waiting += 1
  }
  return { now, counts }
}

const present = ({ passes, bookings }: Kept): MemberView => ({
  name: '견본 회원',
  passes: passes.map(({ uses, ...pass }) => ({ ...pass, used: uses.length })),
  bookings: [...bookings].sort((a, b) => b.day.localeCompare(a.day) || b.start - a.start),
})

/** 실제 API 와 같은 모양의 견본 예약. 규칙은 서버와 같은 함수로 본다. */
export const sampleBooking: BookingAPI = {
  week: async () => sampleWeek(),
  open: async () => structuredClone(present(load(kstNow()))),
  async book(input) {
    const parsed = bookSchema.safeParse(input)
    if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? '다시 골라 주세요.')
    const { classId, day, start, wait } = parsed.data
    const { now, counts } = sampleWeek()
    const session = sessionsOn({ classes, closures: studio.hours.closures, rule: studio.booking }, counts, now, day).find(({ id }) => id === classId)
    const problem = sessionProblem(session, studio.booking, now, wait)
    if (problem) throw new Error(problem)
    const item = session!
    const kept = load(now)
    if (kept.bookings.some((booking) => booking.day === day && booking.start === start && booking.status !== 'cancelled')) throw new Error('같은 시각에 이미 예약하거나 대기 중인 수업이 있습니다.')
    const kind = studio.lessons.find(({ id }) => id === item.lessonId)!.kind
    const { passes } = present(kept)
    const [pass] = usablePasses(passes, kind, day)
    if (!pass) throw new Error(noPassReason(passes, kind, day))
    const booking: Booking = {
      ...describe(item), id: newCode(), classId, day, start, status: wait ? 'waiting' : 'booked', passId: pass.id, returned: false, promoted: false, place: wait ? item.waiting + 1 : null,
    }
    keep({ passes: kept.passes.map((one) => (one.id === pass.id && !wait ? { ...one, uses: [...one.uses, booking.id] } : one)), bookings: [booking, ...kept.bookings] })
    return booking
  },
  async cancel(_key, bookingId) {
    const now = kstNow()
    const kept = load(now)
    const found = kept.bookings.find(({ id }) => id === bookingId)
    if (!found || (found.status !== 'booked' && found.status !== 'waiting')) throw new Error('예약 내역을 찾을 수 없습니다.')
    if (minutesUntil(now, found.day, found.start) <= 0) throw new Error('이미 시작한 수업은 취소할 수 없습니다.')
    const returned = found.status === 'waiting' || returnsUse(now, found.day, found.start, studio.booking)
    const cancelled: Booking = { ...found, status: 'cancelled', returned, place: null }
    keep({
      passes: kept.passes.map((pass) => (returned ? { ...pass, uses: pass.uses.filter((id) => id !== bookingId) } : pass)),
      bookings: kept.bookings.map((booking) => (booking.id === bookingId ? cancelled : booking)),
    })
    return cancelled
  },
  async request(input) {
    const parsed = passRequestSchema.safeParse(input)
    if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? '입력한 내용을 확인해 주세요.')
    const product = studio.products.find(({ id }) => id === parsed.data.productId)
    if (!product) throw new Error('판매를 종료한 횟수권입니다. 다른 횟수권을 선택해 주세요.')
    const now = kstNow()
    const kept = load(now)
    const code = newCode()
    // 견본에는 돈을 받고 확인해 줄 센터가 없어 신청하면 바로 쓸 수 있게 넣는다.
    const pass = { id: code, code, kind: product.kind, name: product.name, price: product.price, count: product.count, used: 0, status: 'active' as const, startsOn: now.day, endsOn: passEnd(now.day, product.days) }
    keep({ ...kept, passes: [{ ...pass, uses: [] }, ...kept.passes] })
    return pass
  },
}

export { sampleCounts } from './occupancy'
