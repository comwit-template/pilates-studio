'use client'

import Link from 'next/link'
import type { Studio } from '@/lib/studio'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { container } from '@/services/app/_components'
import { menu } from './menu'

export function Footer({ studio }: { studio: Studio }) {
  const { contact, location } = studio
  const facts = [contact.owner && `대표 ${contact.owner}`, contact.businessNumber && `사업자등록번호 ${contact.businessNumber}`].filter(Boolean)
  return (
    <footer className="mt-auto border-t border-line-strong">
      <div className={cn(container, 'grid gap-10 pt-10 pb-10 md:grid-cols-[1fr_auto] md:pt-14 md:pb-14')}>
        <address className="space-y-1.5 text-label text-soft-foreground not-italic">
          <p className="mb-4 text-body font-medium text-foreground">{studio.koreanName}</p>
          <p>{location.address}</p>
          <p><a href={`tel:${contact.phone}`} className="tabular-nums underline-offset-4 hover:underline">{contact.phone}</a></p>
          {contact.email ? <p>{contact.email}</p> : null}
          {facts.length ? <p>{facts.join(' · ')}</p> : null}
        </address>
        <nav aria-label="아래 메뉴">
          <ul className="grid grid-cols-3 gap-x-9 text-label md:flex">
            {[...menu, { href: '/my', label: '내 예약' }].map(({ href, label }) => (
              <li key={href}><Link href={href} className="flex min-h-11 items-center underline-offset-4 hover:underline">{label}</Link></li>
            ))}
          </ul>
        </nav>
        {sampleSite ? <p className="text-caption text-muted-foreground md:col-span-2">견본 사이트예요. 센터와 강사, 예약 현황은 가상이고 사진은 AI로 만들었어요.</p> : null}
      </div>
    </footer>
  )
}
