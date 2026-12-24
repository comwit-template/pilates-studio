'use client'

import { cancelUntil, clock, dayLabel, returnsUse, type BookingRule, type Now } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { waitingText, type Booking } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { timeText } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'

export function ComingList({ items, rule, now }: { items: Booking[]; rule: BookingRule; now: Now }) {
  const booking = useBooking((state) => ({ busy: state.busy, actions: state.actions }))
  return (
    <ul aria-label="다가오는 수업" className="border-t border-foreground">
      {items.map((item) => {
        const returns = returnsUse(now, item.day, item.start, rule)
        const waiting = item.status === 'waiting'
        return (
          <li key={item.id} className="grid grid-cols-[1fr_auto] items-end gap-x-6 gap-y-4 border-b border-border py-6 md:grid-cols-[13rem_1fr_auto] md:items-center md:py-8">
            <p className="max-md:col-span-2"><span className="block text-label text-muted-foreground">{dayLabel(item.day)}</span><span className={cn(timeText, 'mt-1 block text-[2.25rem] leading-none md:text-[2.75rem]')}>{clock(item.start)}</span></p>
            <div className="min-w-0">
              <p className="text-title-md font-medium">{item.lesson}<span className="ml-2.5 text-label font-normal text-muted-foreground">{item.teacher}</span></p>
              <p className="mt-1 text-label text-pretty text-soft-foreground">
                {waiting ? `${waitingText(item.place)}. 자리가 나면 1회를 쓰고 예약돼요.` : returns ? `${cancelUntil(item.day, item.start, rule)}까지 취소하면 1회가 돌아와요.` : '취소 기한이 지나 취소해도 1회는 돌아오지 않아요.'}
                {item.promoted ? ' 대기하던 자리가 나서 예약됐어요.' : ''}
              </p>
            </div>
            <Button type="button" variant="outline" disabled={booking.busy} onClick={() => booking.actions.cancel(item, returns)} aria-label={`${dayLabel(item.day)} ${item.lesson} ${waiting ? '대기' : '예약'} 취소`} className="h-11 border-line-strong px-5">{waiting ? '대기 취소' : '취소'}</Button>
          </li>
        )
      })}
    </ul>
  )
}
