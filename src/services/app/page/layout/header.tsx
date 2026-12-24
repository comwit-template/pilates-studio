'use client'

import { useSyncExternalStore } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Studio } from '@/lib/studio'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container } from '@/services/app/_components'
import { menu } from './menu'

const onScroll = (update: () => void) => {
  addEventListener('scroll', update, { passive: true })
  return () => removeEventListener('scroll', update)
}
const link = cn('flex min-h-11 items-center text-label font-medium', focusRing)

export function Header({ studio }: { studio: Studio }) {
  const pathname = usePathname()
  const moved = useSyncExternalStore(onScroll, () => scrollY > 8, () => false)
  return (
    <header className={cn('sticky top-0 z-sticky border-b transition-colors duration-base', moved ? 'border-border bg-background/92 backdrop-blur-xl' : 'border-transparent')}>
      <div className={cn(container, 'flex h-14 items-center justify-between gap-6 md:h-18')}>
        <Link href="/" aria-label={`${studio.name} ${studio.koreanName} 첫 화면`} className={cn('wide flex min-h-11 items-center text-[.9375rem] leading-none font-normal tracking-[0.04em] md:text-[1.0625rem]', focusRing)}>
          {studio.name}
        </Link>
        <nav aria-label="주요 메뉴">
          <ul className="flex items-center gap-9">
            {menu.map(({ href, label }) => (
              <li key={href} className={cn(href !== '/location' && 'hidden md:block', href === '/location' && 'md:block')}>
                <Link href={href} aria-current={pathname === href ? 'page' : undefined} className={cn(link, 'relative after:absolute after:bottom-2 after:left-0 after:h-px after:w-full after:origin-left after:bg-current after:transition-transform after:duration-500 hover:after:scale-x-100', pathname === href ? 'after:scale-x-100' : 'after:scale-x-0')}>{label}</Link>
              </li>
            ))}
            <li className="hidden md:block">
              <Link href="/my" aria-current={pathname === '/my' ? 'page' : undefined} className={cn('flex h-10 items-center border px-5 text-label font-medium transition-colors hover:bg-foreground hover:text-background', pathname === '/my' ? 'border-foreground bg-foreground text-background' : 'border-foreground', focusRing)}>내 예약</Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  )
}
