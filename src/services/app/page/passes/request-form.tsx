'use client'

import { useState } from 'react'
import { formatPhone } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { Input } from '@/lib/components/ui/input'
import { Label } from '@/lib/components/ui/label'
import { TextField } from '@/lib/components/ui/text-field'
import { fieldErrors } from '@/lib/form-errors'
import { sampleSite } from '@/lib/site-mode'
import { passRequestSchema, type Pass, type Product } from '@/lib/studio'
import { useBooking } from '@/services/app/state/booking'

export function RequestForm({ product, onDone }: { product: Product; onDone(pass: Pass): void }) {
  const booking = useBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const [person, setPerson] = useState({ name: '', phone: '', agreed: false })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const set = (change: Partial<typeof person>) => {
    setErrors({})
    setPerson((now) => ({ ...now, ...change }))
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const input = { ...person, productId: product.id }
    const found = fieldErrors(passRequestSchema, input)
    setErrors(sampleSite && found?.agreed ? { ...found, agreed: '체험 안내를 확인해 주세요.' } : (found ?? {}))
    if (found) return
    const pass = await booking.actions.request({ ...input, agreed: true })
    if (pass) onDone(pass)
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-x-10 gap-y-6 py-7 md:grid-cols-[1fr_1fr_1.2fr] md:items-start md:py-10">
      {sampleSite ? <p className="text-label text-soft-foreground md:col-span-3">실제 신청이나 결제 없이 이 브라우저에서만 체험합니다. 이름과 전화번호는 임의로 입력해 주세요. 센터에 전송하지 않습니다.</p> : null}
      <TextField label="이름" required error={errors.name}>
        <Input value={person.name} maxLength={20} autoComplete={sampleSite ? 'off' : 'name'} onChange={(event) => set({ name: event.target.value })} className="h-13 bg-card text-body" />
      </TextField>
      <TextField label="전화번호" required error={errors.phone}>
        <Input type="tel" inputMode="tel" autoComplete={sampleSite ? 'off' : 'tel'} placeholder="010-0000-0000" value={person.phone} onChange={(event) => set({ phone: formatPhone(event.target.value) })} className="h-13 bg-card text-body tabular-nums" />
      </TextField>
      <div>
        <Label className="flex min-h-11 items-center gap-3 text-body font-medium md:mt-6">
          <Checkbox checked={person.agreed} onCheckedChange={(next) => set({ agreed: next === true })} className="size-5" />
          {sampleSite ? '체험 안내를 확인했습니다' : '개인정보 수집·이용에 동의합니다'}
        </Label>
        {sampleSite ? null : <p className="pl-8 text-label text-pretty text-muted-foreground">횟수권과 예약 확인에 이름과 전화번호를 사용합니다. 마지막 수업일로부터 1년 후에 삭제합니다. 동의하지 않으면 신청할 수 없습니다.</p>}
        {errors.agreed ? <p role="alert" className="mt-1.5 pl-8 text-label text-destructive">{errors.agreed}</p> : null}
        <Button type="submit" disabled={booking.busy} className="mt-5 h-14 w-full text-body">{booking.busy ? '처리 중…' : sampleSite ? `${product.name} 신청 체험하기` : `${product.name} 신청하기`}</Button>
        <p className="mt-3 text-label text-muted-foreground">{sampleSite ? '신청 후 바로 수업 예약을 체험할 수 있습니다.' : '센터에서 결제 후 횟수권을 발급받으면 수업을 예약할 수 있습니다.'}</p>
      </div>
    </form>
  )
}
