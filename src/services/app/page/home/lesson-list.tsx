'use client'

import Link from 'next/link'
import type { Studio } from '@/lib/studio'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container, LineLink, Photo, sectionTitle } from '@/services/app/_components'

/** 수업마다 가로로 긴 사진 한 장. 넓은 화면은 두 줄로 어긋나게 놓는다. */
export function LessonList({ lessons }: { lessons: Studio['lessons'] }) {
  return (
    <section className={cn(container, 'pt-20 md:pt-40')}>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
        <h2 className={sectionTitle}>그룹 수업과 개인 레슨</h2>
        <LineLink href="/classes">수업별 진행 순서</LineLink>
      </div>
      <ul className="mt-8 grid gap-y-10 max-md:-mx-5 md:mt-14 md:grid-cols-2 md:gap-x-10 md:gap-y-20">
        {lessons.map((lesson, index) => (
          <li key={lesson.id} className={cn(index % 2 === 1 && 'md:mt-28')}>
            <Link href={`/classes#${lesson.id}`} className={cn('group block', focusRing)}>
              <span className="block overflow-hidden"><Photo image={lesson.image} alt="" sizes="(min-width: 768px) 50vw, 100vw" className="aspect-[3/2] w-full transition-transform duration-[1.4s] ease-out group-hover:scale-[1.025]" /></span>
              <span className="mt-4 flex items-baseline justify-between gap-4 max-md:px-5">
                <span className="text-title-lg font-medium tracking-[-0.02em]">{lesson.name}</span>
                <span className="shrink-0 text-label text-muted-foreground">{lesson.level}</span>
              </span>
              <span className="mt-1 block text-body text-soft-foreground max-md:px-5">{lesson.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
