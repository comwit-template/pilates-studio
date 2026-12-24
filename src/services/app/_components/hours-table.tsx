import { clockLabel, WEEKDAYS } from '@/lib/booking'
import type { Studio } from '@/lib/studio'
import { cn } from '@/lib/utils'

type Hour = Studio['hours']['week'][number]
const same = (a: Hour, b: Hour) => a.open === b.open && (!a.open || (a.opensAt === b.opensAt && a.closesAt === b.closesAt))

/** 월요일부터 일요일까지, 시간이 같은 요일을 한 줄로 묶는다. */
function hourRows(week: Hour[]): { days: string; hour: Hour }[] {
  const rows: { days: number[]; hour: Hour }[] = []
  for (const day of [1, 2, 3, 4, 5, 6, 0]) {
    const last = rows.at(-1)
    if (last && same(last.hour, week[day])) last.days.push(day)
    else rows.push({ days: [day], hour: week[day] })
  }
  return rows.map(({ days, hour }) => ({ days: days.length > 2 ? `${WEEKDAYS[days[0]]} – ${WEEKDAYS[days.at(-1)!]}` : days.map((day) => WEEKDAYS[day]).join(', '), hour }))
}

export function HoursTable({ hours, className }: { hours: Studio['hours']; className?: string }) {
  return (
    <dl className={cn('border-t border-line-strong text-body', className)}>
      {hourRows(hours.week).map(({ days, hour }) => (
        <div key={days} className="flex justify-between gap-4 border-b border-border py-3.5">
          <dt className="text-soft-foreground">{days}</dt>
          <dd className="text-right tabular-nums">{hour.open ? `${clockLabel(hour.opensAt)} – ${clockLabel(hour.closesAt)}` : '쉬는 날'}</dd>
        </div>
      ))}
      {hours.closures.length ? (
        <div className="flex justify-between gap-8 py-3.5 text-muted-foreground">
          <dt className="shrink-0">쉬는 날</dt>
          <dd className="text-right">{hours.closures.map(({ name }) => name).join(', ')}</dd>
        </div>
      ) : null}
    </dl>
  )
}
