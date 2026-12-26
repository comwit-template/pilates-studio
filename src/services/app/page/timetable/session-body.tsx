'use client'

import Link from 'next/link'
import { cancelUntil, kstNow, noPassReason, passLeft, returnsUse, sessionProblem, dayLabel, usablePasses } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { sampleSite } from '@/lib/site-mode'
import { waitingText, type ClassSession, type StudioView } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { Face, KeyForm, Segments, useWeek } from '@/services/app/_components'

const line = 'flex items-center justify-between gap-6 border-b border-border py-4'

/** 남은 자리, 쓸 횟수권, 취소 기한을 한 번에 보고 누른다. */
export function SessionBody({ view, session }: { view: StudioView; session: ClassSession }) {
  const { week, member, memberReady, busy, actions } = useWeek()
  const rule = view.studio.booking
  const { lesson, teacher, mine, state, capacity, left, day, start } = session
  const now = week?.now ?? kstNow()
  const wait = state === 'full'
  const problem = sessionProblem(session, rule, now, wait)
  const passes = member?.passes ?? []
  const [pass] = usablePasses(passes, lesson.kind, day)
  const using = mine ? passes.find(({ id }) => id === mine.passId) : pass
  const booked = mine && mine.status !== 'waiting'
  const waiting = mine ? mine.status === 'waiting' : wait
  const inTime = returnsUse(now, day, start, rule)
  const deadline = cancelUntil(day, start, rule)
  const sampleNotice = '이 브라우저에서만 체험할 수 있습니다. 실제 예약이나 대기 신청은 없습니다.'
  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-4 md:px-8">
        <div className="flex items-center gap-4 border-b border-border py-4">
          <Face teacher={teacher} className="size-14" />
          <p className="min-w-0 text-body"><span className="font-medium">{teacher.name}</span> <span className="text-muted-foreground">{teacher.role}</span><span className="block truncate text-label text-soft-foreground">{lesson.level} · {lesson.minutes}분</span></p>
        </div>
        <div className="border-b border-border py-5">
          <p className="flex justify-between text-body">
            <span>{state === 'closed' ? session.note || '휴강' : `정원 ${capacity}명 · ${left ? `${left}자리 남음` : '만석'}`}</span>
            {session.waiting ? <span className="text-muted-foreground">대기 {session.waiting}명</span> : null}
          </p>
          <Segments total={capacity} left={state === 'closed' ? 0 : left} className="mt-4" />
        </div>

        {member && using ? (
          <div className="border-b border-border py-5">
            <p className="flex justify-between text-body"><span className="font-medium">{using.name}</span><span className="tabular-nums">{passLeft(using)}회 남음</span></p>
            <Segments total={using.count} left={passLeft(using)} next={!mine && !wait && !problem} className="mt-4" />
            <p className="mt-3 text-label text-muted-foreground">
              {booked ? '예약 시 1회 차감 · ' : waiting ? '대기 중 차감 없음 · ' : problem ? null : `예약 후 ${passLeft(using) - 1}회 남음 · `}
              {using.endsOn ? `${dayLabel(using.endsOn)}까지 이용 가능` : ''}
            </p>
          </div>
        ) : null}
        {state === 'closed' || (!mine && problem) ? null : (
          <p className={cn(line, 'items-start text-label text-soft-foreground')}>
            <span className="shrink-0">{waiting ? '자동 예약' : '취소 기한'}</span>
            <span className="text-right text-pretty">{waiting
              ? inTime ? `${deadline}까지 빈자리가 나면 대기 순서대로 예약을 확정하고 1회를 차감합니다.` : '취소 기한이 지나 빈자리가 나도 자동으로 예약하지 않습니다.'
              : inTime ? `${deadline}까지 취소하면 1회를 돌려드립니다.` : '취소 기한이 지나 취소해도 횟수를 돌려드리지 않습니다.'}</span>
          </p>
        )}
        {memberReady && !member && !problem ? <div className="pt-5"><p className="text-body font-medium">횟수권을 연결해 주세요</p><KeyForm className="mt-3" /></div> : null}
      </div>

      <div className="border-t border-border px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:px-8 md:pb-8">
        {mine ? (
          <>
            <p aria-live="polite" className="text-title-md font-medium">{mine.status === 'waiting' ? waitingText(mine.place) : mine.status === 'booked' ? (sampleSite ? '예약 체험 완료' : '예약 확정') : mine.status === 'attended' ? '출석' : '결석'}</p>
            {sampleSite ? <p className="mt-1 text-label text-muted-foreground">{sampleNotice}</p> : null}
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button type="button" variant="outline" disabled={busy || mine.status === 'attended' || mine.status === 'missed'} onClick={() => actions.cancel(mine, inTime)} className="h-13 border-line-strong text-body">{mine.status === 'waiting' ? '대기 취소' : '예약 취소'}</Button>
              <Button asChild className="h-13 text-body"><Link href="/my">내 예약</Link></Button>
            </div>
          </>
        ) : problem ? (
          <p className="py-2 text-body text-soft-foreground">{problem}</p>
        ) : member && !pass ? (
          <>
            <p className="text-body text-soft-foreground">{noPassReason(passes, lesson.kind, day)}</p>
            <Button asChild className="mt-4 h-13 w-full text-body"><Link href="/passes">횟수권 보기</Link></Button>
          </>
        ) : (
          <>
            {sampleSite ? <p className="mb-3 text-label text-muted-foreground">{sampleNotice}</p> : null}
            <Button type="button" disabled={busy || !pass} onClick={() => actions.book(session)} className="h-14 w-full text-body">{busy ? '처리 중…' : wait ? `대기 신청하기 (${session.waiting + 1}번째)` : '수업 예약하기 (1회 차감)'}</Button>
          </>
        )}
      </div>
    </>
  )
}
