'use client'

import { useMobile } from '@comwit/ui'
import { BottomSheet, BottomSheetContent, BottomSheetDescription, BottomSheetHeader, BottomSheetTitle } from '@/lib/components/ui/bottom-sheet'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/lib/components/ui/sheet'
import { clockLabel, dayLabel } from '@/lib/booking'
import type { ClassSession, StudioView } from '@/lib/studio'
import { SessionBody } from './session-body'

/** 넓은 화면은 옆에서, 휴대폰은 아래에서 여는 같은 내용의 창 */
export function SessionSheet({ view, session, onClose }: { view: StudioView; session: ClassSession | null; onClose(): void }) {
  const { isMobile } = useMobile()
  const change = (open: boolean) => !open && onClose()
  const title = session?.lesson.name ?? '수업'
  const time = session ? `${dayLabel(session.day)} ${clockLabel(session.start)} – ${clockLabel(session.start + session.lesson.minutes)}` : ''
  if (isMobile)
    return (
      <BottomSheet open={session !== null} onOpenChange={change}>
        <BottomSheetContent glassVariant="frosted" className="max-h-[92svh] bg-popover">
          <BottomSheetHeader className="px-5 text-left">
            <BottomSheetTitle className="text-[1.75rem] leading-tight font-light tracking-[-0.03em]">{title}</BottomSheetTitle>
            <BottomSheetDescription className="mt-1 text-body text-soft-foreground tabular-nums">{time}</BottomSheetDescription>
          </BottomSheetHeader>
          {session ? <SessionBody key={session.key} view={view} session={session} /> : null}
        </BottomSheetContent>
      </BottomSheet>
    )
  return (
    <Sheet open={session !== null} onOpenChange={change}>
      <SheetContent side="right" glassVariant="frosted" className="flex w-full flex-col gap-0 bg-popover p-0 sm:max-w-[30rem]">
        <SheetHeader className="px-8 pt-10 pb-2">
          <SheetTitle className="text-[2.25rem] leading-tight font-light tracking-[-0.03em]">{title}</SheetTitle>
          <SheetDescription className="mt-1 text-body text-soft-foreground tabular-nums">{time}</SheetDescription>
        </SheetHeader>
        {session ? <SessionBody key={session.key} view={view} session={session} /> : null}
      </SheetContent>
    </Sheet>
  )
}
