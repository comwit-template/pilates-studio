'use client'

import { dayLabel, passLeft, type Day } from '@/lib/booking'
import { KINDS, type Pass } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { Segments } from '@/services/app/_components'

/** 남은 횟수를 큰 숫자와 선으로 보여 준다. 쓴 만큼 왼쪽부터 가늘어진다. */
export function PassCard({ pass, today }: { pass: Pass; today: Day }) {
  const left = passLeft(pass)
  const over = pass.status !== 'active' || !left || Boolean(pass.endsOn && pass.endsOn < today)
  const note = pass.status === 'requested' ? '센터가 확인하면 쓸 수 있어요.' : pass.status === 'stopped' ? '멈춘 횟수권이에요.' : pass.endsOn ? `${dayLabel(pass.endsOn)}까지` : ''
  return (
    <li className={cn('border-t border-foreground pt-5', over && 'opacity-55')}>
      <p className="flex items-baseline justify-between"><span className="text-title-md font-medium">{pass.name}</span><span className="text-label text-muted-foreground">{KINDS[pass.kind]} 수업</span></p>
      <p className="mt-4 flex items-end gap-2"><span className="wide text-[4rem] leading-[.8] font-thin">{left}</span><span className="text-label text-muted-foreground">/ {pass.count}회 남음</span></p>
      <Segments total={pass.count} left={left} className="mt-6" />
      <p className="mt-3 flex justify-between gap-4 text-label text-soft-foreground"><span>{note}</span><span className="tracking-wider tabular-nums">{pass.code}</span></p>
    </li>
  )
}
