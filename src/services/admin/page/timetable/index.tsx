'use client'

import { useState } from 'react'
import { PlusIcon } from '@comwit/ui/icons'
import { clock, clockLabel, WEEKDAYS } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/lib/components/ui/sheet'
import { Skeleton } from '@/lib/components/ui/skeleton'
import type { ClassInput } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { adminCard, AdminPage, AdminPageHeader } from '@/services/admin/_components'
import { useAdminTimetable, type AdminTimetable as Table } from '@/services/admin/state/timetable'
import { ClassForm } from './class-form'

const WEEK = [1, 2, 3, 4, 5, 6, 0]

/** 매주 되풀이하는 시간표. 요일마다 한 칸에 시각 순서로 쌓는다. */
export default function AdminTimetable() {
  const timetable = useAdminTimetable((state) => ({ table: state.table.load() }))
  const [editing, setEditing] = useState<{ id: string | null; value: ClassInput } | null>(null)
  const { data, isError, error } = timetable.table
  const table = data as Table | null
  const add = (weekday: number) => setEditing({ id: null, value: { weekday, start: 600, lessonId: table?.lessons[0]?.id ?? '', teacherId: table?.teachers.find(({ active }) => active)?.id ?? '', capacity: 6 } })
  return (
    <AdminPage width="full" className="max-w-[1500px]">
      <AdminPageHeader title="주간 시간표" description="매주 같은 요일, 같은 시각에 열려요. 하루만 쉴 때는 예약 화면에서 그날 수업을 쉬어 주세요." action={<Button type="button" className="h-11 px-5" disabled={!table} onClick={() => add(1)}><PlusIcon /> 수업 넣기</Button>} />
      {isError ? <p role="alert" className="text-body text-destructive">{error}</p> : null}
      {table ? (
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="요일마다의 수업">
          <ul className="grid min-w-[68rem] grid-cols-7 gap-3">
            {WEEK.map((weekday) => (
              <li key={weekday} className={cn(adminCard, 'flex flex-col')}>
                <h2 className="border-b border-foreground px-4 py-3 text-title-sm">{WEEKDAYS[weekday]}</h2>
                <ul className="flex-1 divide-y divide-border">
                  {table.classes.filter((item) => item.weekday === weekday).map(({ id, ...value }) => {
                    const lesson = table.lessons.find((one) => one.id === value.lessonId)?.name ?? '지운 수업'
                    const teacher = table.teachers.find((one) => one.id === value.teacherId)?.name ?? ''
                    return (
                      <li key={id}>
                        <Button type="button" variant="plain" size="none" onClick={() => setEditing({ id, value })} aria-label={`${WEEKDAYS[weekday]}요일 ${clockLabel(value.start)} ${lesson} 고치기`} className="flex w-full flex-col items-start gap-0 px-4 py-3 text-left hover:bg-secondary">
                          <span className="wide text-title-sm font-light">{clock(value.start)}</span>
                          <span className="mt-1 w-full truncate text-body-sm font-semibold">{lesson}</span>
                          <span className="text-caption text-muted-foreground">{teacher} · {value.capacity}명</span>
                        </Button>
                      </li>
                    )
                  })}
                </ul>
                <Button type="button" variant="ghost" className="h-11 text-muted-foreground" onClick={() => add(weekday)} aria-label={`${WEEKDAYS[weekday]}요일에 수업 넣기`}><PlusIcon /></Button>
              </li>
            ))}
          </ul>
        </div>
      ) : isError ? null : <Skeleton className="h-[36rem] w-full" />}
      <Sheet open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <SheetContent side="right" glassVariant="frosted" className="flex w-full flex-col gap-0 bg-card p-0 sm:max-w-lg">
          <SheetHeader className="border-b border-border px-6 py-5">
            <SheetTitle className="text-title-lg">{editing?.id ? '수업 고치기' : '수업 넣기'}</SheetTitle>
            <SheetDescription className="sr-only">저장하면 사이트 시간표에 바로 보여요.</SheetDescription>
          </SheetHeader>
          {editing && table ? <ClassForm key={editing.id} id={editing.id} initial={editing.value} table={table} onClose={() => setEditing(null)} /> : null}
        </SheetContent>
      </Sheet>
    </AdminPage>
  )
}
