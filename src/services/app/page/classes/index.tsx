'use client'

import { KINDS, type StudioView } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { container, LineLink, pageTitle, Photo } from '@/services/app/_components'
import { useStudio } from '@/services/app/state/studio'

/** 수업마다 큰 사진과 하는 순서. 고르면 시간표에서 그 수업만 보인다. */
export default function Classes() {
  const studio = useStudio((state) => ({ view: state.view.suspend() }))
  if (!studio.view.data) return null
  const { studio: info, classes } = studio.view.data as StudioView
  return (
    <div className="pb-20 md:pb-36">
      <h1 className={cn(container, pageTitle, 'pt-6 md:pt-16')}>수업</h1>
      <ul className="mt-6 space-y-16 md:mt-14 md:space-y-32">
        {info.lessons.map((lesson, index) => {
          const seats = [...new Set(classes.filter(({ lessonId }) => lessonId === lesson.id).map(({ capacity }) => capacity))].sort((a, b) => a - b)
          return (
            <li key={lesson.id} id={lesson.id} className="grid scroll-mt-18 lg:grid-cols-12 lg:items-end">
              <Photo image={lesson.image} alt={`${lesson.name} 동작`} eager={index === 0} sizes="(min-width: 1024px) 66vw, 100vw" className={cn('aspect-[3/2] w-full lg:col-span-8', index % 2 === 1 && 'lg:order-2')} />
              <div className={cn('px-5 pt-6 md:px-10 md:pt-8 lg:col-span-4 lg:pt-0 xl:px-14')}>
                <p className="text-label text-muted-foreground">{lesson.level}</p>
                <h2 className="mt-1 text-[1.75rem] leading-tight font-light tracking-[-0.03em] md:text-[2.5rem]">{lesson.name}</h2>
                <p className="mt-4 text-body text-pretty text-soft-foreground">{lesson.detail}</p>
                <ol className="mt-6 border-t border-line-strong text-body">
                  {lesson.steps.map((step) => <li key={step} className="border-b border-border py-2.5">{step}</li>)}
                </ol>
                <p className="mt-4 text-label text-soft-foreground tabular-nums">{lesson.minutes}분{seats.length ? ` · 정원 ${seats.length > 1 ? `${seats[0]}–${seats.at(-1)}` : seats[0]}명` : ''} · {KINDS[lesson.kind]} 횟수권</p>
                <LineLink href={`/timetable?lesson=${lesson.id}`} className="mt-3">{lesson.name} 시간표 보기</LineLink>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
