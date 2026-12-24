'use client'

import Link from 'next/link'
import { cancelUntil, kstNow, noPassReason, passLeft, returnsUse, sessionProblem, shortDay, usablePasses } from '@/lib/booking'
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
  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-4 md:px-8">
        <div className="flex items-center gap-4 border-b border-border py-4">
          <Face teacher={teacher} className="size-14" />
          <p className="min-w-0 text-body"><span className="font-medium">{teacher.name}</span> <span className="text-muted-foreground">{teacher.role}</span><span className="block truncate text-label text-soft-foreground">{lesson.level} · {lesson.minutes}분</span></p>
        </div>
        <div className="border-b border-border py-5">
          <p className="flex justify-between text-body">
            <span>{state === 'closed' ? `${session.note}이라 쉬어요` : capacity === 1 ? (left ? '한 분만 받는 자리가 비어 있어요' : '한 분만 받는 자리가 찼어요') : left ? `${capacity}자리 가운데 ${left}자리 남았어요` : `${capacity}자리가 다 찼어요`}</span>
            {session.waiting ? <span className="text-muted-foreground">대기 {session.waiting}명</span> : null}
          </p>
          <Segments total={capacity} left={state === 'closed' ? 0 : left} className="mt-4" />
        </div>

        {member && using ? (
          <div className="border-b border-border py-5">
            <p className="flex justify-between text-body"><span className="font-medium">{using.name}</span><span className="tabular-nums">{passLeft(using)}회 남음</span></p>
            <Segments total={using.count} left={passLeft(using)} next={!mine && !wait && !problem} className="mt-4" />
            <p className="mt-3 text-label text-muted-foreground">
              {booked ? '이 수업에 1회를 썼어요.' : wait || mine ? '자리가 나서 예약으로 바뀔 때 1회를 써요.' : `예약하면 ${passLeft(using) - 1}회가 남아요.`}
              {using.endsOn ? ` ${shortDay(using.endsOn)}까지 쓸 수 있어요.` : ''}
            </p>
          </div>
        ) : null}
        {state === 'closed' || problem?.includes('지났') ? null : (
          <p className={cn(line, 'items-start text-label text-soft-foreground')}>
            <span className="shrink-0">취소 기한</span>
            <span className="text-right text-pretty">{returnsUse(now, day, start, rule) ? `${cancelUntil(day, start, rule)}까지 취소하면 1회가 돌아와요.` : `시작 ${rule.cancel}시간 전이 지나 취소해도 1회가 돌아오지 않아요.`}</span>
          </p>
        )}
        {memberReady && !member && !problem ? <div className="pt-5"><p className="text-body font-medium">횟수권을 연결해 주세요</p><KeyForm className="mt-3" /></div> : null}
      </div>

      <div className="border-t border-border px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:px-8 md:pb-8">
        {mine ? (
          <>
            <p aria-live="polite" className="text-title-md font-medium">{mine.status === 'waiting' ? waitingText(mine.place) : mine.status === 'booked' ? '자리를 잡았어요' : '마친 수업이에요'}</p>
            {sampleSite ? <p className="mt-1 text-label text-muted-foreground">견본이라 센터에는 접수되지 않고 이 브라우저에만 남아요.</p> : null}
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button type="button" variant="outline" disabled={busy || mine.status === 'attended' || mine.status === 'missed'} onClick={() => actions.cancel(mine, returnsUse(now, day, start, rule))} className="h-13 border-line-strong text-body">{mine.status === 'waiting' ? '대기 취소' : '예약 취소'}</Button>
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
            {sampleSite ? <p className="mb-3 text-label text-muted-foreground">견본이라 센터에는 접수되지 않고 이 브라우저에만 남아요.</p> : null}
            <Button type="button" disabled={busy || !pass} onClick={() => actions.book(session)} className="h-14 w-full text-body">{busy ? '잡는 중…' : wait ? (session.waiting ? `대기하기, ${session.waiting + 1}번째` : '대기하기') : '1회 쓰고 자리 잡기'}</Button>
          </>
        )}
      </div>
    </>
  )
}
