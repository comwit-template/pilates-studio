'use client'

import { useState } from 'react'
import { dayLabel, passLeft } from '@/lib/booking'
import { Segments } from '@/lib/components/segments'
import { Button } from '@/lib/components/ui/button'
import { DatePicker } from '@/lib/components/ui/date-picker'
import { Label } from '@/lib/components/ui/label'
import { Switch } from '@/lib/components/ui/switch'
import { TextField } from '@/lib/components/ui/text-field'
import { KINDS } from '@/lib/studio'
import { NumberInput } from '@/services/admin/_components'
import { useAdminMember, type AdminPass } from '@/services/admin/state/member'

/** 횟수권 한 장. 횟수를 더 주거나 기한을 늘리고, 잠시 멈춘다. */
export function PassEditor({ pass }: { pass: AdminPass }) {
  const member = useAdminMember((state) => ({ busy: state.busy, actions: state.actions }))
  const [open, setOpen] = useState(false)
  const [count, setCount] = useState(pass.count)
  const [endsOn, setEndsOn] = useState(pass.endsOn ?? '')
  const [active, setActive] = useState(pass.status !== 'stopped')
  const left = passLeft(pass)
  if (pass.status === 'requested') return <li className="border border-border p-4 text-body-sm text-muted-foreground">{pass.name} 신청을 확인하고 있어요.</li>
  return (
    <li className="border border-border p-4">
      <p className="flex justify-between gap-4 text-body"><span className="font-medium">{pass.name}<span className="ml-2 text-label font-normal text-muted-foreground">{KINDS[pass.kind]}{pass.status === 'stopped' ? ' · 멈춤' : ''}</span></span><span className="tabular-nums">{left} / {pass.count}회 남음</span></p>
      <Segments total={pass.count} left={left} className="mt-3" />
      <p className="mt-3 flex justify-between gap-4 text-label text-muted-foreground"><span>{pass.endsOn ? `${dayLabel(pass.endsOn)}까지` : ''}</span><span className="tracking-wider">{pass.code}</span></p>
      {open ? (
        <div className="mt-4 grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
          <NumberInput label="모두 몇 회" unit="회" value={count} helperText={`${pass.used}회를 썼어요.`} onChange={setCount} />
          <TextField label="마지막 날"><DatePicker value={endsOn} onChange={setEndsOn} className="h-11 bg-card" /></TextField>
          <Label className="flex min-h-11 items-center justify-between gap-3 text-body sm:col-span-2">쓸 수 있게 두기<Switch checked={active} onCheckedChange={setActive} /></Label>
          <span className="flex gap-2 sm:col-span-2">
            <Button type="button" className="h-10" disabled={member.busy} onClick={() => member.actions.editPass(pass.id, { count, endsOn, status: active ? 'active' : 'stopped', note: pass.note })}>저장</Button>
            <Button type="button" variant="ghost" className="h-10" onClick={() => setOpen(false)}>닫기</Button>
          </span>
        </div>
      ) : (
        <Button type="button" variant="ghost" className="mt-2 h-9 px-0 text-soft-foreground" onClick={() => setOpen(true)} aria-label={`${pass.name} ${pass.code} 고치기`}>횟수와 기한 고치기</Button>
      )}
    </li>
  )
}
