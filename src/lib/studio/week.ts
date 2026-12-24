import { openDays, sessionsOn, type Day, type Session } from '@/lib/booking'
import type { Booking, Lesson, StudioView, Teacher, WeekCounts } from './types'

/** 화면에 그리는 회차. mine 은 이 회차에 살아 있는 내 예약이나 대기다. */
export type ClassSession = Session & { lesson: Lesson; teacher: Teacher; mine: Booking | null }

/** 첫 화면, 주간 시간표, 강사 화면이 모두 이 함수로 하루를 만든다. */
export function daySessions({ studio, teachers, classes }: StudioView, { now, counts }: WeekCounts, day: Day, bookings: Booking[] = []): ClassSession[] {
  return sessionsOn({ classes, closures: studio.hours.closures, rule: studio.booking }, counts, now, day).flatMap((session) => {
    const lesson = studio.lessons.find(({ id }) => id === session.lessonId)
    const teacher = teachers.find(({ id }) => id === session.teacherId)
    if (!lesson || !teacher) return []
    const mine = bookings.find((item) => item.classId === session.id && item.day === day && item.status !== 'cancelled') ?? null
    return [{ ...session, lesson, teacher, mine }]
  })
}

/** 지금부터 예약할 수 있거나 대기할 수 있는 가까운 회차 몇 개. 오늘 남은 수업이 없으면 다음 날로 넘어간다. */
export function nextSessions(view: StudioView, week: WeekCounts, size: number): ClassSession[] {
  const found: ClassSession[] = []
  for (const day of openDays(week.now, view.studio.booking)) {
    found.push(...daySessions(view, week, day).filter(({ state }) => state === 'open' || state === 'full'))
    if (found.length >= size) break
  }
  return found.slice(0, size)
}

/** 남은 자리를 적는 말. 어느 화면에서나 같은 말이 나온다. */
export function seatText({ state, left, note, waiting }: Pick<Session, 'state' | 'left' | 'note' | 'waiting'>): string {
  if (state === 'closed') return note || '휴강'
  if (state === 'over') return '마감'
  if (state === 'full') return waiting ? `대기 ${waiting}` : '만석'
  return `${left}자리`
}

/** 대기 순서를 말로 적는다. */
export const waitingText = (place: number | null): string => (place && place > 1 ? `${place}번째로 기다리고 있어요` : '다음 차례로 기다리고 있어요')
