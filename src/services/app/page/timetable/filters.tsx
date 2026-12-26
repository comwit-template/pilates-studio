'use client'

import { XIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import type { StudioView } from '@/lib/studio'
import { cn } from '@/lib/utils'
import type { Pick } from './use-pick'

/** 수업 종류로 거른다. 강사 화면에서 넘어오면 강사 이름도 함께 보인다. */
export function Filters({ view, pick }: { view: StudioView; pick: Pick }) {
  const item = 'h-11 shrink-0 border-b text-label'
  return (
    <div role="group" aria-label="수업 필터" className="no-scrollbar -mx-5 mt-4 flex gap-6 overflow-x-auto px-5 md:mx-0 md:mt-8 md:px-0">
      {pick.teacher ? (
        <Button type="button" variant="plain" size="none" onClick={() => pick.go({ teacher: null })} className={cn(item, 'border-foreground font-semibold')}>
          {pick.teacher.name} {pick.teacher.role} <XIcon className="size-3.5" />
          <span className="sr-only">필터 해제</span>
        </Button>
      ) : null}
      {[null, ...view.studio.lessons].map((lesson) => {
        const on = pick.lesson?.id === lesson?.id
        return (
          <Button key={lesson?.id ?? 'all'} type="button" variant="plain" size="none" aria-pressed={on} onClick={() => pick.go({ lesson: lesson?.id ?? null })} className={cn(item, on ? 'border-foreground font-semibold' : 'border-transparent text-muted-foreground hover:text-foreground')}>
            {lesson?.name ?? '전체'}
          </Button>
        )
      })}
    </div>
  )
}
