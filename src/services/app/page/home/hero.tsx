'use client'

import type { StudioView } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { container, LineLink, Picture } from '@/services/app/_components'
import { TodayLines } from './today-lines'

/** 이름을 한 글자씩 놓는다. 가운데에서 떨어진 칸 수만큼 양끝으로 벌어진다. */
function Letters({ word, down }: { word: string; down?: boolean }) {
  const letters = [...word]
  return letters.map((letter, index) => (
    <span key={index} style={{ '--at': index - (letters.length - 1) / 2 } as React.CSSProperties} className={down ? 'stretch-letter-y' : 'stretch-letter'}>{letter}</span>
  ))
}

/**
 * 위아래를 비우고 긴 사진 한 장을 끝에서 끝까지 놓는다. 이름은 사진 속 몸과 같은 방향으로 길어진다.
 * 넓은 화면은 옆에서 찍은 몸을 따라 가로로, 휴대폰은 위에서 찍은 몸의 양옆에 반씩 나눠 세로로 벌어진다.
 */
export function Hero({ view }: { view: StudioView }) {
  const { name, koreanName, hero } = view.studio
  return (
    <section className="md:pt-[clamp(1.5rem,7svh,5rem)]">
      <div className="relative">
        <Picture image={hero.image} mobileImage={hero.mobileImage} alt="" eager className="aspect-[2/3] w-full max-md:max-h-[max(18rem,calc(100svh-14.5rem-env(safe-area-inset-bottom)))] md:aspect-[3/1]" />
        <h1 aria-label={`${name} ${koreanName}`} className="wide absolute inset-0 font-thin text-foreground [container-type:size]">
          <span aria-hidden="true" className="absolute inset-x-10 top-[7cqh] hidden justify-between text-[7.6cqw] leading-none md:flex"><Letters word={name} /></span>
          {/* 사진 높이에 맞춰 세로 로고와 첫 수업을 함께 보여 준다. */}
          {[name.slice(0, Math.ceil(name.length / 2)), name.slice(Math.ceil(name.length / 2))].map((half, side) => (
            <span key={side} aria-hidden="true" className={cn('absolute top-[5cqh] flex h-[calc(min(100cqh,100svh-7.25rem-env(safe-area-inset-bottom))-10cqh)] w-[37cqw] flex-col items-center justify-between text-[min(21cqw,22cqh)] leading-[.74] md:hidden', side ? 'right-0' : 'left-0')}><Letters word={half} down /></span>
          ))}
        </h1>
      </div>
      <div className={cn(container, 'grid gap-x-16 pb-14 md:pt-5 md:pb-16 lg:grid-cols-[1fr_minmax(0,46rem)] lg:items-end')}>
        <div className="rise order-2 pt-8 lg:order-1 lg:pt-0">
          <p className="text-[1.625rem] leading-[1.35] font-light tracking-[-0.03em] whitespace-pre-line md:text-[clamp(1.5rem,2.2vw,2.25rem)]">{hero.title}</p>
          {hero.text ? <p className="mt-2 text-body text-soft-foreground">{hero.text}</p> : null}
        </div>
        <div className="order-1 lg:order-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-body font-medium md:text-title-md">다가오는 수업</h2>
            <LineLink href="/timetable" className="max-md:gap-2 max-md:text-label max-md:[&>span]:w-8">수업 시간표 보기</LineLink>
          </div>
          <TodayLines view={view} />
        </div>
      </div>
    </section>
  )
}
