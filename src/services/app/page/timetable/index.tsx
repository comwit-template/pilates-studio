'use client'

import { addDays, shortDay } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { Skeleton } from '@/lib/components/ui/skeleton'
import type { StudioView } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { container, pageTitle, useWeek } from '@/services/app/_components'
import { useStudio } from '@/services/app/state/studio'
import { DayList } from './day-list'
import { Filters } from './filters'
import { SessionSheet } from './session-sheet'
import { usePick } from './use-pick'
import { WeekGrid } from './week-grid'

const PAGE = 7

export default function Timetable() {
  const studio = useStudio((state) => ({ view: state.view.suspend() }))
  return studio.view.data ? <WeekTable view={studio.view.data as StudioView} /> : null
}

/** 넓은 화면은 일곱 날을 한 표로, 휴대폰은 하루씩 줄로 보여 준다. 수업을 누르면 같은 창이 열린다. */
function WeekTable({ view }: { view: StudioView }) {
  const { week, member, failed } = useWeek()
  const pick = usePick(view, week, member?.bookings ?? [])
  const page = pick.day ? Math.floor(pick.days.indexOf(pick.day) / PAGE) : 0
  const pages = Math.ceil(pick.days.length / PAGE)
  return (
    <div className="pb-20 md:pb-32">
      <div className={cn(container, 'pt-6 md:pt-16')}>
        <div className="flex items-end justify-between gap-6">
          <h1 className={pageTitle}>시간표</h1>
          {pages > 1 ? (
            <div className="hidden gap-2 md:flex">
              {Array.from({ length: pages }, (_, index) => (
                <Button key={index} type="button" variant="outline" aria-pressed={index === page} onClick={() => pick.go({ day: addDays(pick.days[0], index * PAGE) })} className={cn('h-11 border-line-strong px-5 tabular-nums', index === page && 'border-foreground bg-foreground text-background hover:bg-foreground hover:text-background')}>
                  {shortDay(addDays(pick.days[0], index * PAGE))} – {shortDay(pick.days[Math.min((index + 1) * PAGE, pick.days.length) - 1])}
                </Button>
              ))}
            </div>
          ) : null}
        </div>
        <p className="mt-3 text-label text-soft-foreground">오늘부터 {view.studio.booking.days}일간 예약 가능 · {view.studio.booking.close ? `시작 ${view.studio.booking.close}분 전 마감` : '수업 시작 시 마감'}</p>
        <Filters view={view} pick={pick} />
      </div>
      {failed ? <p role="alert" className={cn(container, 'pt-8 text-body text-destructive')}>{failed}</p> : null}
      {week ? (
        <>
          <WeekGrid days={pick.days.slice(page * PAGE, (page + 1) * PAGE)} pick={pick} view={view} today={week.now.day} />
          <DayList pick={pick} view={view} today={week.now.day} />
        </>
      ) : failed ? null : (
        <div className={cn(container, 'pt-10')}><Skeleton className="h-[34rem] w-full" /></div>
      )}
      <SessionSheet view={view} session={pick.open} onClose={() => pick.go({ class: null })} />
    </div>
  )
}
