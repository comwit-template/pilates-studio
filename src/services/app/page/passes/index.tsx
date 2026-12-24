'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Button } from '@/lib/components/ui/button'
import { sampleSite } from '@/lib/site-mode'
import { KINDS, type Pass, type Studio } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { container, pageTitle, Segments } from '@/services/app/_components'
import { useStudio } from '@/services/app/state/studio'
import { PassDone } from './pass-done'
import { RequestForm } from './request-form'

export default function Passes() {
  const studio = useStudio((state) => ({ view: state.view.suspend() }))
  return studio.view.data ? <PassPicker studio={studio.view.data.studio as Studio} /> : null
}

/** 횟수권을 고르면 옆(휴대폰은 바로 아래)에서 신청한다. 온라인 결제는 없다. */
function PassPicker({ studio }: { studio: Studio }) {
  const params = useSearchParams()
  const { products, policies } = studio
  const [pickedId, setPickedId] = useState<string | null>(params.get('pick'))
  const [done, setDone] = useState<Pass | null>(null)
  const picked = products.find(({ id }) => id === pickedId) ?? null
  const most = Math.max(1, ...products.map(({ count }) => count))
  if (done) return <PassDone pass={done} />
  return (
    <div className={cn(container, 'pt-6 pb-20 md:pt-16 md:pb-36')}>
      <h1 className={pageTitle}>횟수권</h1>
      <p className="mt-3 max-w-xl text-body text-pretty text-soft-foreground">예약할 때 1회를 써요. 수업 {studio.booking.cancel}시간 전까지 취소하면 그대로 돌아와요.</p>
      <ul role="radiogroup" aria-label="횟수권" className="mt-8 border-t border-foreground md:mt-14">
        {products.map((product) => {
          const on = product.id === picked?.id
          return (
            <li key={product.id} className="border-b border-border">
              <Button
                type="button"
                variant="plain"
                size="none"
                role="radio"
                aria-checked={on}
                onClick={() => setPickedId(on ? null : product.id)}
                className={cn('grid w-full grid-cols-[1fr_auto] items-center gap-x-8 gap-y-3 py-5 text-left whitespace-normal transition-colors md:grid-cols-[15rem_1fr_7rem_9rem] md:py-7', on ? '-mx-5 w-[calc(100%+2.5rem)] bg-foreground px-5 text-background md:mx-0 md:w-full md:px-6' : 'hover:bg-secondary')}
              >
                <span>
                  <span className="block text-title-lg font-medium tracking-[-0.02em]">{product.name}</span>
                  <span className={cn('block text-label', on ? 'opacity-75' : 'text-muted-foreground')}>{product.text || `${KINDS[product.kind]} 수업`}</span>
                </span>
                <span className="max-md:order-last max-md:col-span-2"><span className="block" style={{ width: `${Math.max(4, (product.count / most) * 100)}%` }}><Segments total={product.count} left={product.count} /></span></span>
                <span className={cn('text-right text-label max-md:hidden', on ? 'opacity-75' : 'text-muted-foreground')}>{product.days}일 안에</span>
                <span className="text-right"><span className="block text-title-lg tabular-nums">{product.price.toLocaleString('ko-KR')}원</span><span className={cn('block text-label md:hidden', on ? 'opacity-75' : 'text-muted-foreground')}>{product.days}일 안에</span></span>
              </Button>
              {on ? <RequestForm product={product} onDone={(pass) => { setDone(pass); window.scrollTo({ top: 0 }) }} /> : null}
            </li>
          )
        })}
      </ul>
      {sampleSite ? <p className="mt-4 text-label text-muted-foreground">견본 가격이에요. 견본에서는 결제하지 않아요.</p> : null}
      <dl className="mt-16 grid gap-x-10 gap-y-8 md:mt-28 md:grid-cols-4">
        {policies.map(({ title, text }) => (
          <div key={title} className="border-t border-line-strong pt-4"><dt className="text-title-md font-medium">{title}</dt><dd className="mt-2 text-body text-pretty text-soft-foreground">{text}</dd></div>
        ))}
      </dl>
    </div>
  )
}
