'use client'

import Link from 'next/link'
import type { Teacher } from '@/lib/studio'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container, LineLink, Photo, sectionTitle } from '@/services/app/_components'

/** 같은 벽 앞에서 찍은 전신 사진을 틈 없이 붙여 벽이 끝에서 끝까지 이어지게 한다. */
export function TeacherWall({ teachers }: { teachers: Teacher[] }) {
  if (!teachers.length) return null
  return (
    <section className="pt-24 md:pt-44">
      <div className={cn(container, 'flex flex-wrap items-end justify-between gap-x-8 gap-y-2')}>
        <h2 className={sectionTitle}>같이 숨 쉬는 사람들</h2>
        <LineLink href="/teachers">강사 소개</LineLink>
      </div>
      <ul className="no-scrollbar mt-8 flex snap-x snap-mandatory overflow-x-auto md:mt-14 md:overflow-visible">
        {teachers.map((teacher) => (
          <li key={teacher.id} className="w-[62vw] shrink-0 snap-start md:w-auto md:flex-1">
            <Link href={`/teachers#${teacher.slug}`} className={cn('group block', focusRing)}>
              <Photo image={teacher.photo} alt={`${teacher.name} ${teacher.role}`} sizes="(min-width: 768px) 25vw, 62vw" className="aspect-[2/3] w-full" />
              <span className="mt-4 block px-5 md:px-10">
                <span className="text-title-md font-medium">{teacher.name}</span>
                <span className="ml-2.5 text-label text-muted-foreground">{teacher.role}</span>
                <span className="mt-1 block text-body text-pretty text-soft-foreground">{teacher.line}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
