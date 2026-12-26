'use client'

import Link from 'next/link'
import type { Studio } from '@/lib/studio'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container, LineLink, sectionTitle, Segments } from '@/services/app/_components'

/** 횟수권을 횟수만큼 나눈 선으로 견준다. 긴 것은 끝까지, 짧은 것은 짧게 그린다. */
export function PassLines({ products }: { products: Studio['products'] }) {
  if (!products.length) return null
  const most = Math.max(...products.map(({ count }) => count))
  return (
    <section className={cn(container, 'pt-24 md:pt-44')}>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
        <h2 className={sectionTitle}>횟수권 가격과 이용 기간</h2>
        <LineLink href="/passes">횟수권 선택하기</LineLink>
      </div>
      <ul className="mt-8 border-t border-line-strong md:mt-14">
        {products.map(({ id, name, count, days, price }) => (
          <li key={id} className="border-b border-border">
            <Link href={`/passes?pick=${id}`} className={cn('group grid items-center gap-x-2 gap-y-3 md:gap-x-8 py-5 transition-colors hover:bg-secondary max-md:grid-cols-2 md:h-20 md:grid-cols-[10rem_1fr_7rem_9rem] md:py-0', focusRing)}>
              <span className="text-title-md font-medium">{name}<span className="ml-2 text-label text-muted-foreground md:hidden">{days}일</span></span>
              <span className="max-md:order-last max-md:col-span-2"><span className="block" style={{ width: `${Math.max(4, (count / most) * 100)}%` }}><Segments total={count} left={count} /></span></span>
              <span className="text-right text-label text-muted-foreground max-md:hidden">{days}일</span>
              <span className="text-right text-title-md tabular-nums">{price.toLocaleString('ko-KR')}원</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
