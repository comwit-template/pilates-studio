'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const tabs = [
  { href: '/', label: '홈' },
  { href: '/classes', label: '수업' },
  { href: '/timetable', label: '시간표' },
  { href: '/passes', label: '횟수권' },
  { href: '/my', label: '내 예약' },
]

/** 휴대폰의 아래 막대. 지금 화면 위에 긴 선이 놓인다. */
export function TabBar() {
  const pathname = usePathname()
  return (
    <>
      <div aria-hidden="true" className="h-[calc(3.75rem+env(safe-area-inset-bottom))] md:hidden" />
      <nav aria-label="바로가기" className="fixed inset-x-0 bottom-0 z-appbar border-t border-line-strong bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
        <ul className="grid h-15 grid-cols-5">
          {tabs.map(({ href, label }) => {
            const current = pathname === href || (href === '/classes' && pathname === '/teachers')
            return (
              <li key={href}>
                <Link href={href} aria-current={pathname === href ? 'page' : undefined} className={cn('relative -mt-px flex h-full items-center justify-center border-t-2 text-label', current ? 'border-foreground font-semibold' : 'border-transparent text-muted-foreground')}>
                  {label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </>
  )
}
