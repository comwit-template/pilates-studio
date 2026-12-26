import { addDays, daysBetween, weekday, type Day } from './day'
import { clockLabel, type Minute, type Now } from './time'

/**
 * 정원이 있는 수업의 규칙. 화면, 견본, 서버가 모두 이 파일로 판단한다.
 *
 *   수업(WeekClass) = 매주 같은 요일, 같은 시각에 열리는 한 줄
 *   회차(Session)   = 그 수업이 실제로 열리는 하루. 수업 id 와 날짜로 가리킨다.
 *   남은 자리       = 정원 − 그 회차에 잡힌 자리
 */
export type WeekClass = {
  id: string
  /** 0 은 일요일 */
  weekday: number
  start: Minute
  lessonId: string
  teacherId: string
  capacity: number
}
/** 센터가 통째로 쉬는 날. 'MM-DD' 는 해마다, 'YYYY-MM-DD' 는 그날만 쉰다. */
export type Closure = { day: string; name: string }
export type BookingRule = {
  /** 오늘을 넣어 며칠 치를 받을지 */
  days: number
  /** 시작 몇 분 전까지 예약을 받을지 */
  close: number
  /** 시작 몇 시간 전까지 취소하면 횟수를 돌려줄지 */
  cancel: number
  /** 한 회차에 몇 명까지 대기를 받을지. 0 이면 대기를 받지 않는다. */
  waiting: number
}
/** 공개해도 되는 회차별 수. 누가 예약했는지는 담지 않는다. closed 는 휴강한 까닭이고 휴강이 아니면 null. */
export type SessionCount = { classId: string; day: Day; taken: number; waiting: number; closed: string | null }

/**
 * open 자리 있음, full 다 참, over 예약 받는 시간이 지남, closed 휴강이나 쉬는 날.
 * 첫 화면과 시간표가 같은 회차를 다르게 적지 않도록 이 값만 쓴다.
 */
export type SessionState = 'open' | 'full' | 'over' | 'closed'
export type Session = WeekClass & { key: string; day: Day; left: number; waiting: number; state: SessionState; note: string }

export const sessionKey = (classId: string, day: Day): string => `${classId}@${day}`

/** 지금부터 그 시각까지 남은 분. 지났으면 0 보다 작다. */
export const minutesUntil = (now: Now, day: Day, start: Minute): number => daysBetween(now.day, day) * 1440 + start - now.minute

export const closureOn = (closures: Closure[], day: Day): string | null =>
  closures.find((closure) => closure.day === day || closure.day === day.slice(5))?.name ?? null

/** 예약을 받는 날들. 오늘부터 rule.days 일. */
export const openDays = (now: Now, rule: BookingRule): Day[] => Array.from({ length: rule.days }, (_, index) => addDays(now.day, index))

/** 하루에 열리는 회차를 시각 순서로 준다. */
export function sessionsOn(
  { classes, closures, rule }: { classes: WeekClass[]; closures: Closure[]; rule: BookingRule },
  counts: SessionCount[],
  now: Now,
  day: Day,
): Session[] {
  const rest = closureOn(closures, day)
  return classes
    .filter((item) => item.weekday === weekday(day))
    .map((item) => {
      const count = counts.find((one) => one.classId === item.id && one.day === day)
      const left = Math.max(0, item.capacity - (count?.taken ?? 0))
      const note = rest ?? count?.closed ?? null
      const state: SessionState = note !== null ? 'closed' : minutesUntil(now, day, item.start) < rule.close ? 'over' : left ? 'open' : 'full'
      return { ...item, key: sessionKey(item.id, day), day, left, waiting: count?.waiting ?? 0, state, note: note ?? '' }
    })
    .sort((a, b) => a.start - b.start || a.id.localeCompare(b.id))
}

/** 이 회차를 예약하거나 대기할 수 없으면 까닭을, 있으면 null 을 준다. 저장하기 전에 본다. */
export function sessionProblem(session: Session | undefined, rule: BookingRule, now: Now, wait: boolean): string | null {
  if (!session) return '현재 시간표에 없는 수업입니다. 시간표를 다시 확인해 주세요.'
  if (session.day < now.day) return '이미 지난 수업입니다.'
  if (session.day >= addDays(now.day, rule.days)) return '아직 예약 기간이 아닙니다.'
  if (session.state === 'closed') return session.note ? `휴강 · ${session.note}` : '휴강'
  if (session.state === 'over') return '예약을 마감했습니다.'
  if (wait) {
    if (session.left) return '자리가 남아 있습니다. 대기 없이 예약할 수 있습니다.'
    if (session.waiting >= rule.waiting) return rule.waiting ? '대기 인원도 마감했습니다.' : '이 수업은 대기를 받지 않습니다.'
    return null
  }
  return session.left ? null : '방금 자리가 다 찼어요.'
}

/** 지금 취소하면 횟수를 돌려받는지 */
export const returnsUse = (now: Now, day: Day, start: Minute, rule: BookingRule): boolean => minutesUntil(now, day, start) >= rule.cancel * 60

/** 횟수를 돌려받을 수 있는 마지막 때. '12월 27일 오후 7:00' */
export function cancelUntil(day: Day, start: Minute, rule: BookingRule): string {
  const total = start - rule.cancel * 60
  const back = Math.floor(total / 1440)
  const [, month, date] = addDays(day, back).split('-').map(Number)
  return `${month}월 ${date}일 ${clockLabel(total - back * 1440)}`
}
