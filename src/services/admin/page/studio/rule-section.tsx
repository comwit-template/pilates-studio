'use client'

import { clock, minuteOf, WEEKDAYS } from '@/lib/booking'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { Label } from '@/lib/components/ui/label'
import { TimePicker } from '@/lib/components/ui/time-picker'
import type { Studio } from '@/lib/studio'
import { AdminSection, NumberInput, RowsEditor, TextInput } from '@/services/admin/_components'

type Hours = Studio['hours']

export function BookingSection({ booking, onChange }: { booking: Studio['booking']; onChange(change: Partial<Studio['booking']>): void }) {
  return (
    <AdminSection title="예약 받기">
      <div className="grid gap-4 sm:grid-cols-2">
        <NumberInput label="예약 받는 기간" unit="일" value={booking.days} helperText="오늘을 넣어 세요. 14면 두 주 치가 열려요." onChange={(days) => onChange({ days })} />
        <NumberInput label="예약 마감" unit="분" value={booking.close} helperText="30이면 시작 30분 전까지 받아요." onChange={(close) => onChange({ close })} />
        <NumberInput label="취소 기한" unit="시간" value={booking.cancel} helperText="12면 시작 12시간 전까지 취소할 때 1회를 돌려줘요." onChange={(cancel) => onChange({ cancel })} />
        <NumberInput label="대기 인원" unit="명" value={booking.waiting} helperText="수업마다 받는 대기예요. 0이면 받지 않아요." onChange={(waiting) => onChange({ waiting })} />
      </div>
    </AdminSection>
  )
}

/** 안내에 보이는 운영 시간과, 모든 수업이 쉬는 날 */
export function HoursSection({ hours, onChange }: { hours: Hours; onChange(change: Partial<Hours>): void }) {
  return (
    <AdminSection title="운영 시간과 쉬는 날" description="운영 시간은 안내에만 보여요. 예약은 주간 시간표를 따라요.">
      <ul className="divide-y divide-border border-y border-border">
        {[1, 2, 3, 4, 5, 6, 0].map((day) => {
          const hour = hours.week[day]
          const change = (next: Partial<typeof hour>) => onChange({ week: hours.week.map((other, index) => (index === day ? { ...other, ...next } : other)) })
          return (
            <li key={day} className="grid min-h-15 grid-cols-[5.5rem_1fr] items-center gap-4 py-2">
              <Label className="flex h-11 items-center gap-2.5 text-body"><Checkbox checked={hour.open} onCheckedChange={(open) => change({ open: open === true })} /> {WEEKDAYS[day]}</Label>
              {hour.open ? (
                <span className="grid max-w-sm grid-cols-[1fr_auto_1fr] items-center gap-2">
                  <TimePicker value={clock(hour.opensAt)} onChange={(value) => change({ opensAt: minuteOf(value) })} className="h-11 bg-card" />
                  <span aria-hidden="true">–</span>
                  <TimePicker value={clock(hour.closesAt)} onChange={(value) => change({ closesAt: minuteOf(value) })} className="h-11 bg-card" />
                </span>
              ) : (
                <span className="text-label text-muted-foreground">쉬는 날</span>
              )}
            </li>
          )
        })}
      </ul>
      <div>
        <p className="mb-1 text-label font-semibold">모든 수업이 쉬는 날</p>
        <p className="mb-4 text-body-sm text-muted-foreground">해마다 쉬는 날은 12-25, 그해만 쉬는 날은 2027-02-08처럼 적어 주세요.</p>
        <RowsEditor rows={hours.closures} noun="쉬는 날" blank={() => ({ day: '', name: '' })} onChange={(closures) => onChange({ closures })}>
          {(row, change) => (
            <>
              <TextInput label="날짜" value={row.day} placeholder="12-25" onChange={(day) => change({ day: day.trim() })} />
              <TextInput label="까닭" value={row.name} onChange={(name) => change({ name })} />
            </>
          )}
        </RowsEditor>
      </div>
    </AdminSection>
  )
}
