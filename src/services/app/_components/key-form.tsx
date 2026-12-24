'use client'

import { useState } from 'react'
import Link from 'next/link'
import { formatPhone, isPhone, readCode } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { Input } from '@/lib/components/ui/input'
import { TextField } from '@/lib/components/ui/text-field'
import { useBooking } from '@/services/app/state/booking'

/** 받은 횟수권 번호와 전화번호로 이 기기에서 내 예약을 연다. */
export function KeyForm({ className }: { className?: string }) {
  const booking = useBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const [code, setCode] = useState('')
  const [phone, setPhone] = useState('')
  const [missing, setMissing] = useState(false)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setMissing(!(await booking.actions.connect({ code, phone })))
  }

  return (
    <form onSubmit={submit} className={className}>
      <div className="space-y-4">
        <TextField label="횟수권 번호" required>
          <Input value={code} autoCapitalize="characters" autoComplete="off" placeholder="ABCD-2345" onChange={(event) => setCode(readCode(event.target.value))} className="h-13 bg-card text-body tracking-wider uppercase" />
        </TextField>
        <TextField label="전화번호" required error={missing ? '맞는 횟수권이 없어요. 번호를 다시 확인해 주세요.' : undefined}>
          <Input type="tel" inputMode="tel" autoComplete="tel" placeholder="010-0000-0000" value={phone} onChange={(event) => setPhone(formatPhone(event.target.value))} className="h-13 bg-card text-body tabular-nums" />
        </TextField>
      </div>
      <Button type="submit" disabled={booking.busy || code.length < 9 || !isPhone(phone)} className="mt-5 h-13 w-full text-body">연결하기</Button>
      <p className="mt-3 text-label text-muted-foreground">번호는 횟수권을 살 때 센터에서 드려요. 아직 없으면 <Link href="/passes" className="underline underline-offset-4">횟수권</Link>을 먼저 골라 주세요.</p>
    </form>
  )
}
