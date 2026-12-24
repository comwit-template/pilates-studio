'use client'

import { Button } from '@/lib/components/ui/button'
import { cn } from '@/lib/utils'
import { adminCard } from '@/services/admin/_components'
import { useAdminMember, type AdminPassRequest } from '@/services/admin/state/member'

/** 사이트에서 들어온 횟수권 신청. 돈을 받은 뒤 열어 줘야 쓸 수 있다. */
export function RequestList() {
  const member = useAdminMember((state) => ({ requests: state.requests.load(), busy: state.busy, actions: state.actions }))
  const items = member.requests.data as AdminPassRequest[]
  if (!items.length) return null
  return (
    <section aria-label="횟수권 신청" className={cn(adminCard, 'border-foreground')}>
      <h2 className="border-b border-border px-5 py-4 text-title-sm">확인을 기다리는 신청 {items.length}건</h2>
      <ul className="divide-y divide-border">
        {items.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4">
            <p className="min-w-52 flex-1 text-body"><span className="font-medium">{item.memberName}</span> <a href={`tel:${item.phone}`} className="ml-1 text-label text-muted-foreground tabular-nums hover:underline">{item.phone}</a><span className="block text-label text-muted-foreground">{item.createdLabel}</span></p>
            <p className="text-body tabular-nums">{item.name}, {item.price.toLocaleString('ko-KR')}원</p>
            <span className="flex gap-2">
              <Button type="button" variant="ghost" className="h-10 text-muted-foreground" disabled={member.busy} onClick={() => member.actions.decline(item)} aria-label={`${item.memberName} 신청 지우기`}>지우기</Button>
              <Button type="button" className="h-10" disabled={member.busy} onClick={() => member.actions.approve(item)} aria-label={`${item.memberName} 횟수권 열어 주기`}>돈 받고 열어 주기</Button>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
