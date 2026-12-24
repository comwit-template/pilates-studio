'use client'

import { useState } from 'react'
import { SearchIcon } from '@comwit/ui/icons'
import { clockLabel, dayLabel, passLeft } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { Input } from '@/lib/components/ui/input'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/lib/components/ui/sheet'
import { useAdminBooking, type AdminSession } from '@/services/admin/state/booking'
import { useAdminMember, type AdminMember } from '@/services/admin/state/member'

/** 전화로 받은 예약을 회원 목록에서 골라 넣는다. 정원과 횟수는 똑같이 지킨다. */
export function AddSheet({ sessions }: { sessions: AdminSession[] }) {
  const booking = useAdminBooking((state) => ({ openKey: state.openKey, actions: state.actions }))
  const session = sessions.find(({ key }) => key === booking.openKey) ?? null
  return (
    <Sheet open={session !== null} onOpenChange={(open) => !open && booking.actions.open(null)}>
      <SheetContent side="right" glassVariant="frosted" className="flex w-full flex-col gap-0 bg-card p-0 sm:max-w-md">
        <SheetHeader className="border-b border-border px-6 py-5">
          <SheetTitle className="text-title-lg">{session && !session.left ? '대기에 넣기' : '회원 넣기'}</SheetTitle>
          <SheetDescription className="text-label">{session ? `${dayLabel(session.day)} ${clockLabel(session.start)} ${session.lesson}` : ''}</SheetDescription>
        </SheetHeader>
        {session ? <MemberPicker key={session.key} session={session} onDone={() => booking.actions.open(null)} /> : null}
      </SheetContent>
    </Sheet>
  )
}

function MemberPicker({ session, onDone }: { session: AdminSession; onDone(): void }) {
  const [search, setSearch] = useState('')
  const member = useAdminMember((state) => ({ list: state.list.load({ search, page: 1 }) }))
  const { items } = member.list.data
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <label className="relative block px-6 py-4">
        <span className="sr-only">이름이나 전화번호로 찾기</span>
        <SearchIcon className="pointer-events-none absolute top-1/2 left-9.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input type="search" value={search} maxLength={40} onChange={(event) => setSearch(event.target.value)} placeholder="이름, 전화번호" className="h-11 bg-card pl-10" />
      </label>
      <ul className="min-h-0 flex-1 divide-y divide-border overflow-y-auto border-t border-border">
        {items.map((item) => <PickRow key={item.id} item={item as AdminMember} session={session} onDone={onDone} />)}
        {member.list.isSuccess && !items.length ? <li className="px-6 py-10 text-center text-body text-muted-foreground">찾는 회원이 없어요. 회원과 횟수권에서 먼저 만들어 주세요.</li> : null}
      </ul>
    </div>
  )
}

function PickRow({ item, session, onDone }: { item: AdminMember; session: AdminSession; onDone(): void }) {
  const booking = useAdminBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const active = item.passes.filter((pass) => pass.status === 'active' && passLeft(pass))
  return (
    <li className="flex items-center gap-4 px-6 py-3">
      <div className="min-w-0 flex-1">
        <p className="text-body font-medium">{item.name} <span className="ml-1 text-label font-normal text-muted-foreground tabular-nums">{item.phone}</span></p>
        <p className="truncate text-label text-muted-foreground">{active.length ? active.map((pass) => `${pass.name} ${passLeft(pass)}회 남음`).join(', ') : '쓸 횟수권이 없어요'}</p>
      </div>
      <Button type="button" className="h-10" disabled={booking.busy || !active.length} onClick={async () => { if (await booking.actions.add(session, item.id)) onDone() }} aria-label={`${item.name} 넣기`}>넣기</Button>
    </li>
  )
}
