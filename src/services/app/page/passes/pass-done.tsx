'use client'

import type { Pass } from '@/lib/studio'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { container, LineLink, pageTitle, Segments } from '@/services/app/_components'

export function PassDone({ pass }: { pass: Pass }) {
  const ready = pass.status === 'active'
  return (
    <div className={cn(container, 'pt-10 pb-24 md:pt-24 md:pb-40')}>
      <h1 className={pageTitle}>{sampleSite ? '체험용 횟수권 발급' : ready ? '횟수권 발급 완료' : '횟수권 신청 접수'}</h1>
      <p className="mt-3 max-w-xl text-body text-pretty text-soft-foreground">
        {sampleSite ? '이 브라우저에서만 사용할 수 있습니다. 실제 신청이나 결제는 없으며 센터에 정보를 보내지 않았습니다.' : ready ? '수업을 예약할 때마다 1회를 차감합니다.' : '아래 횟수권 번호를 보관해 주세요. 센터에서 결제를 확인한 뒤 횟수권 번호와 전화번호로 예약할 수 있습니다.'}
      </p>
      <div className="mt-10 border-y border-foreground py-7 md:mt-16 md:py-10">
        <p className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1"><span className="text-title-lg font-medium">{pass.name}</span><span className="wide text-[1.25rem] font-light tracking-[0.06em] md:text-[2rem]">{pass.code}</span></p>
        <Segments total={pass.count} left={pass.count} className="mt-7" />
      </div>
      <LineLink href={ready ? '/timetable' : '/my'} className="mt-5">{ready ? '수업 시간표 보기' : '내 예약 보기'}</LineLink>
    </div>
  )
}
