'use client'

import Link from 'next/link'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'

/** 글 옆에 선이 붙은 링크. 올리면 선이 길어진다. */
export function LineLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link href={href} className={cn('group inline-flex min-h-12 items-center gap-4 text-body font-medium whitespace-nowrap', focusRing, className)}>
      {children}
      <span aria-hidden="true" className="h-px w-12 bg-current transition-[width] duration-500 ease-out group-hover:w-24" />
    </Link>
  )
}
