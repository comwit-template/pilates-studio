'use client'

import { useState } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '@comwit/ui/icons'
import { addDays, dayLabel, kstToday, type Day } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { AdminPage, AdminPageHeader } from '@/services/admin/_components'
import { useAdminBooking, type AdminDay } from '@/services/admin/state/booking'
import { AddSheet } from './add-sheet'
import { SessionCard } from './session-card'

/** 하루의 수업과 출석부. 누가 오는지 보고 그 자리에서 출석을 적는다. */
export default function AdminBookings() {
  const [day, setDay] = useState<Day>(() => kstToday())
  const booking = useAdminBooking((state) => ({ day: state.day.load(day) }))
  const { data, isError, error } = booking.day
  const shown = data as AdminDay | null
  return (
    <AdminPage width="full" className="max-w-[1500px]">
      <AdminPageHeader
        title={dayLabel(day)}
        action={
          <div className="flex items-center gap-1">
            <Button type="button" variant="ghost" className="size-11 p-0" onClick={() => setDay(addDays(day, -1))} aria-label="앞날"><ChevronLeftIcon className="size-5" /></Button>
            <Button type="button" variant="outline" className="h-11 bg-card px-5" onClick={() => setDay(kstToday())}>오늘</Button>
            <Button type="button" variant="ghost" className="size-11 p-0" onClick={() => setDay(addDays(day, 1))} aria-label="다음 날"><ChevronRightIcon className="size-5" /></Button>
          </div>
        }
      />
      {isError ? <p role="alert" className="text-body text-destructive">{error}</p> : null}
      {shown ? (
        shown.sessions.length ? (
          <ul className="grid grid-cols-1 gap-5 lg:grid-cols-2 2xl:grid-cols-3">
            {shown.sessions.map((session) => <SessionCard key={session.key} session={session} rest={shown.rest} />)}
          </ul>
        ) : (
          <p className="border border-border bg-card py-20 text-center text-body text-muted-foreground">{shown.rest ? `${shown.rest}이라 쉬어요.` : '이날은 수업이 없어요.'}</p>
        )
      ) : isError ? null : (
        <div className="grid gap-5 lg:grid-cols-2"><Skeleton className="h-72" /><Skeleton className="h-72" /></div>
      )}
      <AddSheet sessions={shown?.sessions ?? []} />
    </AdminPage>
  )
}
