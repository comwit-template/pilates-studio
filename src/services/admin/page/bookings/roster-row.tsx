'use client'

import { Button } from '@/lib/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/lib/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { useAdminBooking, type RosterItem } from '@/services/admin/state/booking'

const MARKS = [['attended', '출석'], ['missed', '결석']] as const

/** 출석부 한 줄. 대기와 취소는 옅게 보인다. */
export function RosterRow({ item }: { item: RosterItem }) {
  const booking = useAdminBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const { status, memberName, phone, memberNote, place, returned, promoted } = item
  const seated = status === 'booked' || status === 'attended' || status === 'missed'
  return (
    <li className={cn('flex min-h-15 items-center gap-3 px-5 py-2', status === 'cancelled' && 'opacity-55')}>
      <div className="min-w-0 flex-1">
        <p className="truncate text-body font-medium">
          {memberName}
          {status === 'waiting' ? <span className="ml-2 text-label font-normal text-muted-foreground">대기 {place}번째</span> : null}
          {status === 'cancelled' ? <span className="ml-2 text-label font-normal text-muted-foreground">취소, {returned ? '1회 돌려줌' : '1회 씀'}</span> : null}
          {status === 'booked' && promoted ? <span className="ml-2 bg-primary-surface px-1.5 py-0.5 text-caption font-semibold">대기에서 올라옴</span> : null}
        </p>
        <p className="truncate text-label text-muted-foreground tabular-nums"><a href={`tel:${phone}`} className="hover:underline">{phone}</a>{memberNote ? ` · ${memberNote}` : ''}</p>
      </div>
      {seated
        ? MARKS.map(([value, label]) => (
            <Button key={value} type="button" variant="outline" aria-pressed={status === value} disabled={booking.busy} onClick={() => booking.actions.mark(item, value)} aria-label={`${memberName} ${label}`} className={cn('h-9 bg-card px-3', status === value && 'border-foreground bg-foreground text-background hover:bg-foreground hover:text-background')}>
              {label}
            </Button>
          ))
        : null}
      {status === 'waiting' ? <Button type="button" variant="ghost" className="h-9 px-2 text-muted-foreground" disabled={booking.busy} onClick={() => booking.actions.cancel(item, true)} aria-label={`${memberName} 대기 취소`}>취소</Button> : null}
      {status === 'booked' ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button type="button" variant="ghost" className="h-9 px-2 text-muted-foreground" disabled={booking.busy} aria-label={`${memberName} 예약 취소`}>취소</Button></DropdownMenuTrigger>
          <DropdownMenuContent align="end" glassVariant="frosted">
            <DropdownMenuItem onSelect={() => booking.actions.cancel(item, true)}>취소하고 1회 돌려주기</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => booking.actions.cancel(item, false)}>취소하고 횟수는 그대로</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
    </li>
  )
}
