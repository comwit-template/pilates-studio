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
    setErrors(found ?? {})
    if (found) return
    const pass = await booking.actions.request({ ...input, agreed: true })
    if (pass) onDone(pass)
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-x-10 gap-y-6 py-7 md:grid-cols-[1fr_1fr_1.2fr] md:items-start md:py-10">
      <TextField label="이름" required error={errors.name}>
        <Input value={person.name} maxLength={20} autoComplete="name" onChange={(event) => set({ name: event.target.value })} className="h-13 bg-card text-body" />
      </TextField>
      <TextField label="전화번호" required error={errors.phone}>
        <Input type="tel" inputMode="tel" autoComplete="tel" placeholder="010-0000-0000" value={person.phone} onChange={(event) => set({ phone: formatPhone(event.target.value) })} className="h-13 bg-card text-body tabular-nums" />
      </TextField>
      <div>
        <Label className="flex min-h-11 items-center gap-3 text-body font-medium md:mt-6">
          <Checkbox checked={person.agreed} onCheckedChange={(next) => set({ agreed: next === true })} className="size-5" />
          개인정보 수집과 이용에 동의해요
        </Label>
        <p className="pl-8 text-label text-pretty text-muted-foreground">이름과 전화번호를 횟수권과 예약을 확인하는 데 쓰고, 마지막 수업에서 1년이 지나면 지워요. 동의하지 않으면 신청할 수 없어요.</p>
        {errors.agreed ? <p role="alert" className="mt-1.5 pl-8 text-label text-destructive">{errors.agreed}</p> : null}
        <Button type="submit" disabled={booking.busy} className="mt-5 h-14 w-full text-body">{booking.busy ? '보내는 중…' : `${product.name} 신청하기`}</Button>
        <p className="mt-3 text-label text-muted-foreground">{sampleSite ? '견본이라 돈을 내지 않고 바로 쓸 수 있게 넣어 드려요.' : '결제는 센터에서 해요. 센터가 확인하면 바로 예약할 수 있어요.'}</p>
      </div>
    </form>
  )
}
