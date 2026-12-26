'use client'

import Link from 'next/link'
import { addDays, clock, clockLabel, closureOn, dayLabel, openDays, WEEKDAYS, weekday } from '@/lib/booking'
import { daySessions, seatText, type StudioView } from '@/lib/studio'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container, LineLink, sectionTitle, timeText, useWeek } from '@/services/app/_components'

/**
 * 하루를 선 하나로 그리고 수업을 시각 자리에 놓는다. 남은 자리가 많을수록 굵다.
 * 어느 날 몇 시쯤 자리가 있는지 한눈에 보고, 누르면 시간표에서 그 수업이 열린다.
 */
export function WeekLines({ view }: { view: StudioView }) {
  const { week, failed } = useWeek()
  const starts = view.classes.map(({ start }) => start)
  if (failed || !starts.length) return null
  const from = Math.floor((Math.min(...starts) - 30) / 60) * 60
  const to = Math.ceil((Math.max(...starts) + 80) / 60) * 60
  const at = (minute: number) => `${((minute - from) / (to - from)) * 100}%`
  const days = week ? openDays(week.now, view.studio.booking).slice(0, 7) : []
  return (
    <section className={cn(container, 'pt-16 md:pt-32')}>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
        <h2 className={sectionTitle}>일주일간 남은 자리</h2>
        <LineLink href="/timetable">수업 시간표 보기</LineLink>
      </div>
      <div className="mt-8 grid grid-cols-[4.25rem_1fr] md:mt-14 md:grid-cols-[7rem_1fr]">
        {week
          ? days.map((day, index) => {
              const rest = closureOn(view.studio.hours.closures, day)
              const sessions = daySessions(view, week, day)
              return (
                <div key={day} className="contents">
                  <Link href={`/timetable?day=${day}`} aria-label={`${dayLabel(day)} 시간표`} className={cn('flex h-13 items-center gap-2 md:h-16 md:gap-4', focusRing)}>
                    <span className={cn(timeText, 'w-6 text-title-md md:w-9 md:text-[1.375rem]')}>{Number(day.slice(8))}</span>
                    <span className="text-label text-muted-foreground">{index ? WEEKDAYS[weekday(day)] : '오늘'}</span>
                  </Link>
                  <div className="relative h-13 md:h-16">
                    <span aria-hidden="true" className="draw-line absolute inset-x-0 top-1/2 h-px bg-line-strong" style={{ animationDelay: `${index * 90}ms` }} />
                    {rest ? <span className="absolute top-1/2 left-0 -translate-y-1/2 bg-background pr-4 text-label text-muted-foreground">{rest}</span> : null}
                    {rest
                      ? null
                      : sessions.map((session) => (
                          <Link
                            key={session.key}
                            href={`/timetable?day=${day}&class=${session.id}`}
                            aria-label={`${clockLabel(session.start)} ${session.lesson.name}, ${seatText(session)}`}
                            style={{ left: at(session.start), width: `${(session.lesson.minutes / (to - from)) * 100}%` }}
                            className={cn('group absolute top-1/2 flex h-11 min-w-4 -translate-y-1/2 items-center', focusRing, session.state === 'over' && 'opacity-35')}
                          >
                            <span className={cn('w-full bg-foreground transition-[height] duration-500 group-hover:h-7', session.left > 3 ? 'h-3.5' : session.left > 1 ? 'h-2' : session.left ? 'h-1' : 'h-px')} />
                            <span className="pointer-events-none absolute bottom-full left-0 z-raised -mb-1 hidden bg-foreground px-2.5 py-1.5 text-caption whitespace-nowrap text-background group-hover:block md:group-focus-visible:block">
                              {clock(session.start)} {session.lesson.name} · {seatText(session)}
                            </span>
                          </Link>
                        ))}
                  </div>
                </div>
              )
            })
          : Array.from({ length: 7 }, (_, index) => <Skeleton key={index} className="col-span-2 my-4 h-5 md:my-5" />)}
        <span />
        <div className="relative mt-2 h-5 text-caption text-muted-foreground tabular-nums" aria-hidden="true">
          {[7, 10, 13, 16, 19, 22].map((hour) => (hour * 60 >= from && hour * 60 < to ? <span key={hour} className="absolute" style={{ left: at(hour * 60) }}>{hour}시</span> : null))}
        </div>
      </div>
      <p className="mt-5 text-label text-muted-foreground">선이 굵을수록 빈자리가 많습니다.{week ? ` ${dayLabel(addDays(week.now.day, view.studio.booking.days - 1))} 수업까지 예약할 수 있습니다.` : ''}</p>
    </section>
  )
}
