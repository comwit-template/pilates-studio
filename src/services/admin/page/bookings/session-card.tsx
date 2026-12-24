'use client'

import { useState } from 'react'
import { clock } from '@/lib/booking'
import { Segments } from '@/lib/components/segments'
import { Button } from '@/lib/components/ui/button'
import { Input } from '@/lib/components/ui/input'
import { cn } from '@/lib/utils'
import { adminCard } from '@/services/admin/_components'
import { useAdminBooking, type AdminSession } from '@/services/admin/state/booking'
import { RosterRow } from './roster-row'

export function SessionCard({ session, rest }: { session: AdminSession; rest: string | null }) {
  const booking = useAdminBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const [closing, setClosing] = useState(false)
  const [reason, setReason] = useState('')
  const { start, lesson, teacher, capacity, left, waiting, state, note, roster } = session
  const taken = capacity - left
  const closed = state === 'closed'
  const seats = roster.filter(({ status }) => status !== 'waiting' && status !== 'cancelled')
  const waits = roster.filter(({ status }) => status === 'waiting')
  const gone = roster.filter(({ status }) => status === 'cancelled')
  return (
    <li className={cn(adminCard, 'flex flex-col', closed && 'bg-secondary')}>
      <div className="flex items-start gap-5 px-5 pt-5">
        <span className="wide text-[1.75rem] leading-none font-light">{clock(start)}</span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-title-md font-semibold">{lesson}</h2>
          <p className="text-label text-muted-foreground">{teacher}</p>
        </div>
        <p className="text-right text-title-md tabular-nums">{taken}<span className="text-muted-foreground"> / {capacity}</span>{waiting ? <span className="block text-label text-muted-foreground">대기 {waiting}</span> : null}</p>
      </div>
      <Segments total={capacity} left={taken} className="mx-5 mt-4 rotate-180" />
      <ul className="mt-4 divide-y divide-border border-y border-border">
        {closed ? <li className="px-5 py-5 text-body text-soft-foreground">{note || '휴강'}이라 쉬어요.</li> : null}
        {seats.map((item) => <RosterRow key={item.id} item={item} />)}
        {waits.map((item) => <RosterRow key={item.id} item={item} />)}
        {gone.map((item) => <RosterRow key={item.id} item={item} />)}
        {closed || roster.length ? null : <li className="px-5 py-5 text-body text-muted-foreground">아직 예약이 없어요.</li>}
      </ul>
      <div className="mt-auto flex flex-wrap gap-2 px-5 py-4">
        {rest ? null : closed ? (
          <Button type="button" variant="outline" className="h-10 bg-card" disabled={booking.busy} onClick={() => booking.actions.reopen(session)}>휴강 풀기</Button>
        ) : closing ? (
          <>
            <label className="min-w-40 flex-1"><span className="sr-only">휴강하는 까닭</span><Input value={reason} maxLength={20} placeholder="까닭 (시간표에 보여요)" onChange={(event) => setReason(event.target.value)} className="h-10 bg-card" /></label>
            <Button type="button" className="h-10" disabled={booking.busy} onClick={() => booking.actions.close(session, reason).then(() => setClosing(false))}>휴강하기</Button>
            <Button type="button" variant="ghost" className="h-10" onClick={() => setClosing(false)}>닫기</Button>
          </>
        ) : (
          <>
            <Button type="button" variant="outline" className="h-10 bg-card" onClick={() => booking.actions.open(session.key)} aria-label={`${clock(start)} ${lesson}에 회원 넣기`}>{left ? '회원 넣기' : '대기에 넣기'}</Button>
            <Button type="button" variant="ghost" className="h-10 text-muted-foreground" onClick={() => setClosing(true)} aria-label={`${clock(start)} ${lesson} 이날만 쉬기`}>이날만 쉬기</Button>
          </>
        )}
      </div>
    </li>
  )
}
