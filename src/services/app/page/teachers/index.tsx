'use client'

import { clock, WEEKDAYS } from '@/lib/booking'
import type { StudioView } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { container, LineLink, pageTitle, Photo, timeText } from '@/services/app/_components'
import { useStudio } from '@/services/app/state/studio'

/** 강사마다 전신 사진과 한 주에 맡는 수업 */
export default function Teachers() {
  const studio = useStudio((state) => ({ view: state.view.suspend() }))
  if (!studio.view.data) return null
  const { studio: info, teachers, classes } = studio.view.data as StudioView
  return (
    <div className="pb-20 md:pb-36">
      <h1 className={cn(container, pageTitle, 'pt-6 md:pt-16')}>강사</h1>
      <ul className="mt-6 md:mt-14">
        {teachers.map((teacher, index) => {
          const week = [1, 2, 3, 4, 5, 6, 0].flatMap((day) => {
            const mine = classes.filter(({ teacherId, weekday }) => teacherId === teacher.id && weekday === day).sort((a, b) => a.start - b.start)
            return mine.length ? [{ day, mine }] : []
          })
          return (
            <li key={teacher.id} id={teacher.slug} className="grid scroll-mt-14 max-md:grid-cols-[min(27vw,18svh)_1fr] max-md:gap-x-4 max-md:px-5 max-md:pt-5 border-t border-line-strong md:scroll-mt-18 md:grid-cols-12">
              <Photo image={teacher.photo} alt={`${teacher.name} ${teacher.role}`} eager={index === 0} sizes="(min-width: 768px) 42vw, 27vw" className={cn('aspect-[2/3] w-full self-start md:col-span-5', index % 2 === 1 && 'md:order-2 md:col-start-8')} />
              <div className={cn('max-md:contents md:col-span-7 md:flex md:flex-col md:justify-end md:px-10 md:py-14 lg:px-20', index % 2 === 1 && 'md:col-start-1')}>
                <div className="max-md:self-center">
                  <h2 className="text-[2rem] leading-tight font-light tracking-[-0.03em] md:text-[3rem]">{teacher.name}<span className="ml-3 text-body tracking-normal text-muted-foreground">{teacher.role}</span></h2>
                  <p className="mt-2 text-body text-pretty md:mt-4 md:text-title-md">{teacher.line}</p>
                </div>
                <p className="mt-5 max-w-lg max-md:col-span-2 md:mt-2 text-body text-pretty text-soft-foreground">{teacher.intro}</p>
                {teacher.career.length ? <ul className="mt-6 space-y-1 max-md:col-span-2 text-label text-muted-foreground">{teacher.career.map((item) => <li key={item}>{item}</li>)}</ul> : null}
                {week.length ? (
                  <dl className="max-md:order-last max-md:mb-8 border-t max-md:col-span-2 md:mt-8 border-line-strong">
                    {week.map(({ day, mine }) => (
                      <div key={day} className="grid grid-cols-[2.5rem_1fr] border-b border-border py-3">
                        <dt className="text-body text-muted-foreground">{WEEKDAYS[day]}</dt>
                        <dd className="flex flex-wrap gap-x-6 gap-y-1">
                          {mine.map(({ id, start, lessonId }) => (
                            <span key={id} className="text-body"><span className={cn(timeText, 'mr-2')}>{clock(start)}</span>{info.lessons.find((lesson) => lesson.id === lessonId)?.name}</span>
                          ))}
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
                <LineLink href={`/timetable?teacher=${teacher.slug}`} className="mt-4 max-md:col-span-2">{teacher.name} {teacher.role} 시간표 보기</LineLink>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
