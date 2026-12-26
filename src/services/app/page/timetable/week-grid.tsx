'use client'

import { clock, clockLabel, closureOn, WEEKDAYS, weekday, type Day } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { seatText, type ClassSession, type StudioView } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { container, Segments, timeText } from '@/services/app/_components'
import type { Pick } from './use-pick'

/** 가로줄은 시각, 세로칸은 날. 칸마다 남은 자리를 굵은 선으로 그리고, 내 자리는 먹색으로 채운다. */
export function WeekGrid({ days, pick, view, today }: { days: Day[]; pick: Pick; view: StudioView; today: Day }) {
  const sessions = days.flatMap((day) => pick.shown.get(day) ?? [])
  const starts = [...new Set(sessions.map(({ start }) => start))].sort((a, b) => a - b)
  return (
    <div className={cn(container, 'hidden pt-8 md:block')}>
      <table className="w-full table-fixed border-collapse">
        <caption className="sr-only">날마다의 수업과 남은 자리</caption>
        <thead>
          <tr className="border-b border-foreground">
            <th scope="col" className="w-20 pb-4 text-left xl:w-24"><span className="sr-only">시각</span></th>
            {days.map((day) => {
              const rest = closureOn(view.studio.hours.closures, day)
              return (
                <th key={day} scope="col" className="pb-4 pl-3 text-left align-bottom font-normal">
                  <span className={cn(timeText, 'block text-[1.75rem] leading-none xl:text-[2.25rem]', rest && 'text-subtle-foreground')}>{Number(day.slice(8))}</span>
                  <span className="mt-2 block text-label text-muted-foreground">{day === today ? '오늘' : `${WEEKDAYS[weekday(day)]}요일`}{rest ? ` · ${rest}` : ''}</span>
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {starts.map((start) => (
            <tr key={start} className="border-b border-border">
              <th scope="row" className={cn(timeText, 'py-4 text-left align-top text-[1.0625rem] font-light')}>{clock(start)}</th>
              {days.map((day) => (
                <td key={day} className="h-px p-0 align-top">
                  {(pick.shown.get(day) ?? []).filter((item) => item.start === start && !(item.state === 'closed' && closureOn(view.studio.hours.closures, day))).map((item) => (
                    <Cell key={item.key} session={item} onOpen={() => pick.go({ day, class: item.id }, 'push')} />
                  ))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {starts.length ? null : <p className="py-20 text-center text-body text-muted-foreground">이 기간에는 선택한 조건에 맞는 수업이 없습니다.</p>}
    </div>
  )
}

function Cell({ session, onOpen }: { session: ClassSession; onOpen(): void }) {
  const { lesson, teacher, state, capacity, left, mine } = session
  const dim = state === 'over' || state === 'closed'
  const text = mine ? (mine.status === 'waiting' ? `대기 ${mine.place}번째` : '예약 완료') : seatText(session)
  return (
    <Button
      type="button"
      variant="plain"
      size="none"
      onClick={onOpen}
      aria-label={`${clockLabel(session.start)} ${lesson.name}, ${teacher.name}, ${text}`}
      className={cn('flex h-full min-h-28 w-full flex-col xl:min-h-24 items-stretch justify-start gap-0 p-3 text-left whitespace-normal', mine && mine.status !== 'waiting' ? 'bg-foreground text-background' : 'hover:bg-secondary', mine?.status === 'waiting' && 'shadow-[inset_0_0_0_1px_var(--ink)]', dim && !mine && 'opacity-40')}
    >
      <span className="text-body leading-snug font-semibold tracking-[-0.02em]">{lesson.name}</span>
      <span className={cn('truncate text-caption', mine && mine.status !== 'waiting' ? 'opacity-75' : 'text-muted-foreground')}>{teacher.name}</span>
      <Segments total={capacity} left={state === 'closed' ? 0 : left} className="mt-auto pt-3" />
      <span className="mt-1.5 text-caption font-medium tabular-nums">{text}</span>
    </Button>
  )
}
