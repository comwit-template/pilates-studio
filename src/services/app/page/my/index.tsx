'use client'

import { minutesUntil } from '@/lib/booking'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { sampleSite } from '@/lib/site-mode'
import type { Studio } from '@/lib/studio'
import { Button } from '@/lib/components/ui/button'
import { cn } from '@/lib/utils'
import { container, KeyForm, LineLink, pageTitle, useWeek } from '@/services/app/_components'
import { useStudio } from '@/services/app/state/studio'
import { ComingList } from './coming-list'
import { PassCard } from './pass-card'
import { PastList } from './past-list'

export default function My() {
  const studio = useStudio((state) => ({ view: state.view.suspend() }))
  const { week, failed, member, memberReady, actions } = useWeek()
  if (!studio.view.data) return null
  const rule = (studio.view.data.studio as Studio).booking
  if (failed) return <p role="alert" className={cn(container, 'py-20 text-body text-destructive')}>{failed}</p>
  if (!week || !memberReady) return <div className={cn(container, 'space-y-8 pt-10 pb-32')}><Skeleton className="h-10 w-40" /><Skeleton className="h-40 w-full" /><Skeleton className="h-64 w-full" /></div>
  if (!member)
    return (
      <div className={cn(container, 'pt-6 pb-24 md:pt-16 md:pb-36')}>
        <h1 className={pageTitle}>내 예약</h1>
        <p className="mt-3 text-body text-soft-foreground">회원가입 없이 횟수권 번호와 전화번호로 예약을 확인할 수 있습니다.</p>
        <KeyForm className="mt-8 max-w-md" />
      </div>
    )
  const live = member.bookings.filter(({ day, start, status }) => (status === 'booked' || status === 'waiting') && minutesUntil(week.now, day, start) > 0)
  const coming = [...live].sort((a, b) => a.day.localeCompare(b.day) || a.start - b.start)
  const past = member.bookings.filter((item) => !live.includes(item))
  return (
    <div className={cn(container, 'pt-6 pb-20 md:pt-16 md:pb-36')}>
      <h1 className={pageTitle}>내 예약</h1>
      {sampleSite ? <p className="mt-2 text-label text-muted-foreground">이 브라우저에만 남는 체험 내역입니다. 실제 예약은 아닙니다.</p> : null}
      <div className="mt-8 grid gap-x-20 gap-y-14 md:mt-14 lg:grid-cols-[1fr_26rem]">
        <div>
          {coming.length ? (
            <ComingList items={coming} rule={rule} now={week.now} />
          ) : (
            <div className="border-t border-foreground py-10"><p className="text-title-lg font-light">예약하거나 대기 중인 수업이 없습니다.</p><LineLink href="/timetable" className="mt-2">수업 시간표 보기</LineLink></div>
          )}
          <PastList items={past} />
        </div>
        <aside className="max-lg:order-first">
          <ul className="space-y-10">{member.passes.map((pass) => <PassCard key={pass.id} pass={pass} today={week.now.day} />)}</ul>
          {sampleSite ? null : <Button type="button" variant="ghost" className="mt-8 h-11 px-0 text-muted-foreground" onClick={() => actions.disconnect()}>이 기기에서 연결 끊기</Button>}
        </aside>
      </div>
    </div>
  )
}
