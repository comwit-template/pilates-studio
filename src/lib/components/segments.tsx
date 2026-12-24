import { cn } from '@/lib/utils'

/**
 * 한 줄을 칸으로 나눠 수를 보여 준다. 시간표에서는 남은 자리, 횟수권에서는 남은 횟수가 굵은 칸이다.
 * next 면 이번에 쓸 칸 하나를 비워 보인다. 뜻은 옆의 글이 말하므로 화면 읽기에서는 뺀다.
 */
export function Segments({ total, left, next, className }: { total: number; left: number; next?: boolean; className?: string }) {
  const used = total - left
  return (
    <span aria-hidden="true" className={cn('flex h-[3px] items-end', total > 24 ? 'gap-px' : 'gap-[3px]', className)}>
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={cn(
            'flex-1 transition-[height,background-color] duration-500',
            index < used ? 'h-px bg-current opacity-35' : next && index === used ? 'h-[3px] border-y border-current' : 'h-[3px] bg-current',
          )}
        />
      ))}
    </span>
  )
}
