'use client'

import { useSearchParams } from 'next/navigation'
import { isDay, openDays, type Day } from '@/lib/booking'
import { daySessions, type Booking, type ClassSession, type StudioView, type WeekCounts } from '@/lib/studio'

type Change = { day?: Day | null; class?: string | null; lesson?: string | null; teacher?: string | null }

/** 고른 날, 연 수업, 거르기를 주소에 둔다. 뒤로 가기로 창이 닫히고, 주소를 보내면 같은 수업이 열린다. */
export function usePick(view: StudioView, week: WeekCounts | null, bookings: Booking[]) {
  const params = useSearchParams()
  // 주소는 누구나 고칠 수 있으므로 지금도 있는 것만 남긴다.
  const lesson = view.studio.lessons.find(({ id }) => id === params.get('lesson')) ?? null
  const teacher = view.teachers.find(({ slug }) => slug === params.get('teacher')) ?? null
  const days = week ? openDays(week.now, view.studio.booking) : []
  const all = new Map(days.map((day) => [day, week ? daySessions(view, week, day, bookings) : []]))
  const shown = new Map([...all].map(([day, sessions]) => [day, sessions.filter((item) => (!lesson || item.lesson.id === lesson.id) && (!teacher || item.teacher.id === teacher.id))]))
  const asked = params.get('day')
  // 오늘 남은 수업이 없으면 다음 수업이 있는 날부터 보여 준다.
  const first = days.find((day) => shown.get(day)?.some(({ state }) => state === 'open' || state === 'full')) ?? days[0]
  const day = asked && isDay(asked) && days.includes(asked) ? asked : first
  const open: ClassSession | null = (day && all.get(day)?.find(({ id }) => id === params.get('class'))) || null

  function go(change: Change, how: 'push' | 'replace' = 'replace') {
    const next = new URLSearchParams(window.location.search)
    for (const [key, value] of Object.entries(change)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    window.history[how === 'push' ? 'pushState' : 'replaceState'](null, '', next.size ? `?${next}` : window.location.pathname)
  }
  return { lesson, teacher, days, shown, day, open, go }
}
export type Pick = ReturnType<typeof usePick>
