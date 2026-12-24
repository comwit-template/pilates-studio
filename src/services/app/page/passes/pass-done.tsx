'use client'

import type { Pass } from '@/lib/studio'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { container, LineLink, pageTitle, Segments } from '@/services/app/_components'

export function PassDone({ pass }: { pass: Pass }) {
  const ready = pass.status === 'active'
  return (
    <div className={cn(container, 'pt-10 pb-24 md:pt-24 md:pb-40')}>
      <h1 className={pageTitle}>{ready ? '횟수권이 들어왔어요' : '신청이 들어갔어요'}</h1>
      <p className="mt-3 max-w-xl text-body text-pretty text-soft-foreground">
        {ready ? '시간표에서 수업을 고르면 1회씩 써요.' : '센터에서 결제하고 나면 아래 번호로 예약할 수 있어요. 번호를 적어 두세요.'}
        {sampleSite ? ' 견본이라 결제하지 않았고 이 브라우저에만 남아요.' : ''}
      </p>
      <div className="mt-10 border-y border-foreground py-7 md:mt-16 md:py-10">
        <p className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1"><span className="text-title-lg font-medium">{pass.name}</span><span className="wide text-[1.25rem] font-light tracking-[0.06em] md:text-[2rem]">{pass.code}</span></p>
        <Segments total={pass.count} left={pass.count} className="mt-7" />
      </div>
      <LineLink href={ready ? '/timetable' : '/my'} className="mt-5">{ready ? '시간표에서 고르기' : '내 예약 보기'}</LineLink>
    </div>
  )
}
