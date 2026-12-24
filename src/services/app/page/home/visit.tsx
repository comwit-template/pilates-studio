'use client'

import type { Studio } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { container, HoursTable, LineLink, Photo, sectionTitle } from '@/services/app/_components'

export function Visit({ studio }: { studio: Studio }) {
  const { space, location, hours } = studio
  return (
    <section className="pt-24 pb-20 md:pt-44 md:pb-36">
      <Photo image={space.image} alt="리포머가 한 줄로 놓인 수업실" sizes="100vw" className="aspect-[3/2] w-full md:max-h-[92svh] md:object-[50%_70%]" />
      <div className={cn(container, 'grid gap-10 pt-8 md:grid-cols-2 md:gap-20 md:pt-14')}>
        <div>
          <h2 className={sectionTitle}>{space.title}</h2>
          <p className="mt-5 text-body text-soft-foreground">{location.address}</p>
          <LineLink href="/location" className="mt-1">오시는 길</LineLink>
        </div>
        <HoursTable hours={hours} />
      </div>
    </section>
  )
}
