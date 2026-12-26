'use client'

import { clock, dayLabel } from '@/lib/booking'
import type { Booking } from '@/lib/studio'

function outcome({ status, returned }: Booking): string {
  if (status === 'cancelled') return returned ? '취소 · 차감 없음' : '취소 · 1회 차감'
  if (status === 'waiting') return '자리가 나지 않음'
  return status === 'missed' ? '결석' : status === 'attended' ? '출석' : '수업 종료'
}

export function PastList({ items }: { items: Booking[] }) {
  if (!items.length) return null
  return (
    <section className="mt-14 md:mt-20">
      <h2 className="text-title-md font-medium">지난 수업과 취소 내역</h2>
      <ul className="mt-4 border-t border-line-strong text-body">
        {items.map((item) => (
          <li key={item.id} className="flex flex-wrap justify-between gap-x-6 border-b border-border py-3.5 text-soft-foreground">
            <span className="tabular-nums">{dayLabel(item.day)} {clock(item.start)}<span className="ml-4 text-foreground">{item.lesson}</span></span>
            <span className="text-label text-muted-foreground">{outcome(item)}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
