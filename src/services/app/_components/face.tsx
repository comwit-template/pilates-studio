import type { Teacher } from '@/lib/studio'
import { cn } from '@/lib/utils'

/** 전신 사진에서 얼굴 둘레만 보이는 작은 네모. 사진은 세로 2:3 이고 얼굴이 위에서 31% 자리에 있다. */
export function Face({ teacher, className }: { teacher: Teacher; className?: string }) {
  if (!teacher.photo) return <span aria-hidden="true" className={cn('block shrink-0 border border-foreground/15 bg-foreground/[0.025]', className)} />
  return (
    <span aria-hidden="true" className={cn('relative block shrink-0 overflow-hidden bg-secondary', className)}>
      <img src={teacher.photo.url} alt="" loading="lazy" className="absolute top-[-74%] left-[-80%] w-[260%] max-w-none" />
    </span>
  )
}
