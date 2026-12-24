'use client'

import { useState } from 'react'
import { PlusIcon, SearchIcon } from '@comwit/ui/icons'
import { formatPhone, isPhone, passLeft } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { Input } from '@/lib/components/ui/input'
import { Pager } from '@/lib/components/ui/pager'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { TextField } from '@/lib/components/ui/text-field'
import { cn } from '@/lib/utils'
import { adminCard, AdminPage, AdminPageHeader } from '@/services/admin/_components'
import { useAdminMember } from '@/services/admin/state/member'
import { MemberSheet } from './member-sheet'
import { RequestList } from './request-list'

export default function AdminMembers() {
  const member = useAdminMember((state) => ({ arg: state.arg, list: state.list.load(state.arg), busy: state.busy, actions: state.actions }))
  const [adding, setAdding] = useState(false)
  const { arg, list } = member
  const { items, page, totalPages } = list.data
  return (
    <AdminPage>
      <AdminPageHeader title="회원과 횟수권" action={<Button type="button" className="h-11 px-5" onClick={() => setAdding((now) => !now)}><PlusIcon /> 회원 더하기</Button>} />
      {adding ? <NewMember onDone={() => setAdding(false)} /> : null}
      <RequestList />
      <section aria-label="회원" className="space-y-4">
        <label className="relative block max-w-sm">
          <span className="sr-only">이름이나 전화번호로 찾기</span>
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" value={arg.search} maxLength={40} onChange={(event) => member.actions.show({ search: event.target.value })} placeholder="이름, 전화번호" className="h-11 bg-card pl-10" />
        </label>
        {list.isError ? <p role="alert" className="text-body text-destructive">{list.error}</p> : null}
        <ul className={cn(adminCard, 'divide-y divide-border')} aria-busy={list.isFetching}>
          {!list.isSuccess && !list.isError ? Array.from({ length: 5 }, (_, index) => <li key={index} className="p-5"><Skeleton className="h-10 w-full" /></li>) : null}
          {items.map(({ id, name, phone, passes }) => {
            const active = passes.filter((pass) => pass.status === 'active')
            return (
              <li key={id}>
                <Button type="button" variant="plain" size="none" onClick={() => member.actions.open(id)} className="grid w-full grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 px-5 py-4 text-left hover:bg-secondary/60 md:grid-cols-[9rem_10rem_1fr]">
                  <span className="truncate text-title-sm">{name}</span>
                  <span className="text-label text-muted-foreground tabular-nums">{phone}</span>
                  <span className="col-span-2 truncate text-body-sm text-soft-foreground md:col-span-1 md:text-right">{active.length ? active.map((pass) => `${pass.name} ${passLeft(pass)}회 남음`).join(', ') : '쓰는 횟수권 없음'}</span>
                </Button>
              </li>
            )
          })}
          {list.isSuccess && !items.length ? <li className="px-5 py-14 text-center text-body text-muted-foreground">{arg.search ? '찾는 회원이 없어요.' : '아직 회원이 없어요.'}</li> : null}
        </ul>
        <Pager page={page} totalPages={totalPages} onChange={(next) => member.actions.show({ page: next })} />
      </section>
      <MemberSheet />
    </AdminPage>
  )
}

/** 센터에서 바로 산 분을 넣는다. 만들고 나면 그 회원이 열려 횟수권을 줄 수 있다. */
function NewMember({ onDone }: { onDone(): void }) {
  const member = useAdminMember((state) => ({ busy: state.busy, actions: state.actions }))
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (await member.actions.create(name, phone)) onDone()
  }
  return (
    <form onSubmit={submit} className={cn(adminCard, 'grid gap-4 p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end')}>
      <TextField label="이름"><Input value={name} maxLength={20} onChange={(event) => setName(event.target.value)} className="h-11 bg-card" /></TextField>
      <TextField label="전화번호"><Input type="tel" inputMode="tel" value={phone} placeholder="010-0000-0000" onChange={(event) => setPhone(formatPhone(event.target.value))} className="h-11 bg-card tabular-nums" /></TextField>
      <Button type="submit" className="h-11 px-6" disabled={member.busy || !name.trim() || !isPhone(phone)}>만들고 열기</Button>
    </form>
  )
}
