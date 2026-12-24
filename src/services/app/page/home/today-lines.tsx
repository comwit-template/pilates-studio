'use client'

import Link from 'next/link'
import { clock, daysBetween, WEEKDAYS, weekday, type Day } from '@/lib/booking'
import { nextSessions, seatText, type StudioView } from '@/lib/studio'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { Segments, timeText, useWeek } from '@/services/app/_components'

const LINES = 3
const when = (today: Day, day: Day) => ['오늘', '내일'][daysBetween(today, day)] ?? `${WEEKDAYS[weekday(day)]}요일`

/** 지금부터 가까운 수업 세 줄. 누르면 시간표에서 그 수업이 열린다. */
export function TodayLines({ view }: { view: StudioView }) {
  const { week, failed } = useWeek()
  if (failed) return null
  const sessions = week ? nextSessions(view, week, LINES) : null
  return (
    <ul aria-label="가까운 수업" className="order-1 divide-y divide-border border-line-strong max-md:-mx-5 max-md:border-b max-md:px-5 md:border-t md:border-b lg:order-2">
      {sessions
        ? sessions.map((session) => (
            <li key={session.key}>
              <Link href={`/timetable?day=${session.day}&class=${session.id}`} className={cn('group grid h-12 grid-cols-[2.5rem_3.75rem_1fr_auto] items-center gap-x-3 md:h-14 md:grid-cols-[3rem_5.5rem_1fr_9rem_3.5rem] md:gap-x-5', focusRing)}>
                <span className="text-label text-muted-foreground">{when(week!.now.day, session.day)}</span>
                <span className={cn(timeText, 'text-[1.0625rem] md:text-[1.375rem]')}>{clock(session.start)}</span>
                <span className="truncate text-body font-medium">{session.lesson.name}<span className="ml-3 font-normal text-muted-foreground max-sm:hidden">{session.teacher.name}</span></span>
                <Segments total={session.capacity} left={session.left} className="max-md:hidden" />
                <span className="text-right text-label tabular-nums">{seatText(session)}</span>
              </Link>
            </li>
          ))
        : Array.from({ length: LINES }, (_, index) => <li key={index} className="flex h-12 items-center md:h-14"><Skeleton className="h-4 w-full" /></li>)}
    </ul>
  )
}
