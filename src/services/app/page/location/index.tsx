'use client'

import Link from 'next/link'
import type { StudioView } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { container, HoursTable, pageTitle, Photo, sectionTitle } from '@/services/app/_components'
import { useStudio } from '@/services/app/state/studio'

export default function Location() {
  const studio = useStudio((state) => ({ view: state.view.suspend() }))
  if (!studio.view.data) return null
  const { studio: info } = studio.view.data as StudioView
  const { location, contact, hours, guides, space } = info
  return (
    <div className="pb-20 md:pb-36">
      <div className={cn(container, 'pt-6 md:pt-16')}>
        <h1 className={pageTitle}>오시는 길</h1>
        <p className="mt-3 text-body text-soft-foreground">{location.address}</p>
        <p className="mt-1 flex flex-wrap gap-x-6">
          <a href={`tel:${contact.phone}`} className="inline-flex min-h-11 items-center text-body underline decoration-line-strong underline-offset-[6px] tabular-nums">{contact.phone}</a>
          {location.mapUrl ? <Link href={location.mapUrl} prefetch={false} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center text-body underline decoration-line-strong underline-offset-[6px]">지도에서 열기</Link> : null}
        </p>
      </div>
      <div className="mt-6 grid md:mt-12 md:grid-cols-2">
        <div className="relative">
          <Photo image={location.map} alt="센터 둘레의 약도" eager sizes="(min-width: 768px) 50vw, 100vw" className="aspect-[3/2] w-full" />
          <span className="absolute flex -translate-x-1/2 -translate-y-full flex-col items-center" style={{ left: `${location.x}%`, top: `${location.y}%` }}>
            <span className="wide bg-foreground px-3 py-1.5 text-caption text-background">{info.name}</span>
            <span className="h-10 w-px bg-foreground" />
          </span>
        </div>
        <Photo image={location.image} alt={`${info.koreanName} 입구`} sizes="(min-width: 768px) 50vw, 100vw" className="aspect-[3/2] w-full" />
      </div>
      <div className={cn(container, 'grid gap-x-20 gap-y-14 pt-12 md:grid-cols-2 md:pt-20')}>
        <dl className="border-t border-line-strong">
          {location.guides.map(({ title, text }) => (
            <div key={title} className="grid gap-1 border-b border-border py-5 sm:grid-cols-[7rem_1fr]"><dt className="text-body font-medium">{title}</dt><dd className="text-body text-pretty text-soft-foreground">{text}</dd></div>
          ))}
        </dl>
        <HoursTable hours={hours} />
      </div>
      <section className={cn(container, 'pt-20 md:pt-36')}>
        <h2 className={sectionTitle}>오시기 전에</h2>
        <dl className="mt-8 grid gap-x-10 gap-y-8 md:mt-12 md:grid-cols-4">
          {guides.map(({ title, text }) => (
            <div key={title} className="border-t border-line-strong pt-4"><dt className="text-title-md font-medium">{title}</dt><dd className="mt-2 text-body text-pretty text-soft-foreground">{text}</dd></div>
          ))}
        </dl>
      </section>
      <section className="pt-20 md:pt-36">
        <h2 className="sr-only">공간</h2>
        <ul className="grid gap-y-10 md:grid-cols-12 md:items-end md:gap-x-10 md:px-10">
          {space.scenes.map(({ name, text, image }) => {
            const wide = image.width > image.height
            return (
              <li key={name} className={wide ? 'md:col-span-6' : 'md:col-span-3'}>
                <Photo image={image} alt={name} sizes={wide ? '(min-width: 768px) 50vw, 100vw' : '(min-width: 768px) 25vw, 100vw'} className={cn('w-full', wide ? 'aspect-[3/2]' : 'aspect-[4/5]')} />
                <p className="mt-4 text-title-sm font-medium max-md:px-5">{name}</p>
                <p className="mt-1 text-body text-pretty text-soft-foreground max-md:px-5 md:min-h-18">{text}</p>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
