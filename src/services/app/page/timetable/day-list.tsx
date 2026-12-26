'use client'

import { useEffect, useRef } from 'react'
import { clock, clockLabel, closureOn, dayLabel, WEEKDAYS, weekday, type Day } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { seatText, type StudioView } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { Segments, timeText } from '@/services/app/_components'
import type { Pick } from './use-pick'

/** 휴대폰의 시간표. 위에서 날을 고르고 아래에서 그날 수업을 한 줄씩 본다. */
export function DayList({ pick, view, today }: { pick: Pick; view: StudioView; today: Day }) {
  const { day, days, shown } = pick
  const strip = useRef<HTMLUListElement>(null)
  useEffect(() => {
    const list = strip.current
    const on = list?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (list && on) list.scrollTo({ left: on.offsetLeft - list.clientWidth / 2 + on.clientWidth / 2 })
  }, [day])
  if (!day) return null
  const rest = closureOn(view.studio.hours.closures, day)
  const sessions = rest ? [] : (shown.get(day) ?? [])
  return (
    <div className="md:hidden">
      <ul ref={strip} aria-label="날짜" className="no-scrollbar sticky top-14 z-raised mt-3 flex overflow-x-auto border-b border-foreground bg-background px-2.5">
        {days.map((item) => {
          const on = item === day
          const off = !shown.get(item)?.some(({ state }) => state === 'open' || state === 'full')
          return (
            <li key={item} className="shrink-0">
              <Button type="button" variant="plain" size="none" aria-pressed={on} aria-label={dayLabel(item)} onClick={() => pick.go({ day: item, class: null })} className={cn('h-17 w-13 flex-col gap-1', on ? 'bg-foreground text-background' : off && 'text-subtle-foreground')}>
                <span className="text-caption">{item === today ? '오늘' : WEEKDAYS[weekday(item)]}</span>
                <span className={cn(timeText, 'text-title-md leading-none')}>{Number(item.slice(8))}</span>
              </Button>
            </li>
          )
        })}
      </ul>
      <ul aria-label={`${dayLabel(day)} 수업`} aria-live="polite" className="px-5">
        {sessions.map((session) => {
          const { lesson, teacher, state, mine, capacity, left } = session
          const text = mine ? (mine.status === 'waiting' ? `대기 ${mine.place}번째` : '예약 완료') : seatText(session)
          const booked = mine && mine.status !== 'waiting'
          return (
            <li key={session.key} className={cn('border-b border-border', booked && '-mx-5 bg-foreground px-5 text-background')}>
              <Button type="button" variant="plain" size="none" onClick={() => pick.go({ day, class: session.id }, 'push')} aria-label={`${clockLabel(session.start)} ${lesson.name}, ${teacher.name}, ${text}`} className={cn('grid w-full grid-cols-[4.75rem_1fr_5.5rem] items-center gap-0 py-5 text-left', (state === 'over' || state === 'closed') && !mine && 'opacity-40')}>
                <span className={cn(timeText, 'text-[1.25rem]')}>{clock(session.start)}</span>
                <span className="min-w-0">
                  <span className="block truncate text-title-sm font-semibold">{lesson.name}</span>
                  <span className={cn('block text-label', booked ? 'opacity-75' : 'text-muted-foreground')}>{teacher.name} · {lesson.minutes}분</span>
                </span>
                <span className="text-right">
                  <span className="block text-label font-medium tabular-nums">{text}</span>
                  <Segments total={capacity} left={state === 'closed' ? 0 : left} className="mt-2" />
                </span>
              </Button>
            </li>
          )
        })}
        {sessions.length ? null : <li className="py-20 text-center text-body text-muted-foreground">{rest ? `${rest} · 휴무` : pick.lesson || pick.teacher ? '선택한 조건에 맞는 수업이 없습니다.' : '이날은 수업이 없습니다.'}</li>}
      </ul>
    </div>
  )
}
