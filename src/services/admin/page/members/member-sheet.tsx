'use client'

import { useState } from 'react'
import { PhoneIcon } from '@comwit/ui/icons'
import { clock, dayLabel } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { Chip } from '@/lib/components/ui/chip'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/lib/components/ui/sheet'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { BOOKING_STATUS } from '@/lib/studio'
import { TextInput } from '@/services/admin/_components'
import { useAdminMember, type AdminMemberDetail } from '@/services/admin/state/member'
import { useAdminStudio } from '@/services/admin/state/studio'
import { PassEditor } from './pass-editor'

export function MemberSheet() {
  const member = useAdminMember((state) => ({ openId: state.openId, detail: state.openId ? state.detail.load(state.openId) : null, actions: state.actions }))
  const item = member.detail?.data as AdminMemberDetail | null | undefined
  return (
    <Sheet open={member.openId !== null} onOpenChange={(open) => !open && member.actions.open(null)}>
      <SheetContent side="right" glassVariant="frosted" className="flex w-full flex-col gap-0 bg-card p-0 sm:max-w-xl">
        <SheetHeader className="border-b border-border px-6 py-5">
          <SheetTitle className="text-title-lg">{item?.name ?? '회원'}</SheetTitle>
          <SheetDescription className="text-label tabular-nums">{item?.phone ?? '회원 정보'}</SheetDescription>
        </SheetHeader>
        {item ? <Detail key={item.id} item={item} /> : member.detail?.isError ? <p role="alert" className="p-6 text-destructive">{member.detail.error}</p> : <Skeleton className="m-6 h-80" />}
      </SheetContent>
    </Sheet>
  )
}

function Detail({ item }: { item: AdminMemberDetail }) {
  const member = useAdminMember((state) => ({ busy: state.busy, actions: state.actions }))
  const studio = useAdminStudio((state) => ({ content: state.content.load() }))
  const [name, setName] = useState(item.name)
  const [note, setNote] = useState(item.note)
  const products = studio.content.data?.products ?? []
  const changed = name.trim() !== item.name || note.trim() !== item.note
  return (
    <div className="flex-1 space-y-9 overflow-y-auto px-6 py-6">
      <section className="space-y-4">
        <Button asChild variant="outline" className="h-11 w-full bg-card"><a href={`tel:${item.phone}`}><PhoneIcon /> {item.phone}</a></Button>
        <TextInput label="이름" value={name} onChange={setName} />
        <TextInput label="센터만 보는 메모" multiline value={note} onChange={setNote} />
        {changed ? <Button type="button" variant="outline" className="h-10 bg-card" disabled={member.busy} onClick={() => member.actions.update(item.id, { name, note })}>저장</Button> : null}
      </section>
      <section>
        <h3 className="text-title-sm">횟수권</h3>
        <ul className="mt-3 space-y-3">{item.passes.map((pass) => <PassEditor key={`${pass.id}${pass.used}${pass.count}${pass.endsOn}${pass.status}`} pass={pass} />)}</ul>
        <p className="mt-5 text-label font-semibold">새로 주기</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {products.map((product) => (
            <Chip key={product.id} variant="outline" disabled={member.busy} onClick={() => member.actions.issue(item.id, product.id)} className="h-10 bg-card px-4">{product.name}</Chip>
          ))}
        </div>
      </section>
      <section>
        <h3 className="text-title-sm">예약</h3>
        <ul className="mt-3 divide-y divide-border border-y border-border">
          {item.bookings.map((booking) => (
            <li key={booking.id} className="flex justify-between gap-4 py-3 text-body-sm">
              <span className="tabular-nums">{dayLabel(booking.day)} {clock(booking.start)} <span className="ml-1 font-medium">{booking.lesson}</span></span>
              <span className="shrink-0 text-muted-foreground">{BOOKING_STATUS[booking.status]}{booking.status === 'cancelled' && !booking.returned ? ', 1회 씀' : ''}</span>
            </li>
          ))}
          {item.bookings.length ? null : <li className="py-6 text-center text-body-sm text-muted-foreground">아직 예약이 없어요.</li>}
        </ul>
      </section>
      <Button type="button" variant="ghost" className="h-10 px-0 text-muted-foreground" disabled={member.busy} onClick={() => member.actions.remove(item.id)}>회원을 완전히 지우기</Button>
    </div>
  )
}
