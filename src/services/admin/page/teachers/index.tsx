'use client'

import { useState } from 'react'
import { ArrowDownIcon, ArrowUpIcon, PlusIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/lib/components/ui/sheet'
import { Skeleton } from '@/lib/components/ui/skeleton'
import type { TeacherInput } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { AdminPage, AdminPageHeader, adminCard, moved } from '@/services/admin/_components'
import { useAdminTeacher } from '@/services/admin/state/teacher'
import { TeacherForm } from './teacher-form'

const blank = (): TeacherInput => ({ name: '', role: '강사', line: '', intro: '', photo: null, career: [], active: true })

export default function AdminTeachers() {
  const teacher = useAdminTeacher((state) => ({ teachers: state.teachers.load(), actions: state.actions }))
  const [editing, setEditing] = useState<{ id: string | null; teacher: TeacherInput } | null>(null)
  const { data, isSuccess, isError, error } = teacher.teachers
  return (
    <AdminPage>
      <AdminPageHeader title="강사" action={<Button type="button" className="h-11 px-5" onClick={() => setEditing({ id: null, teacher: blank() })}><PlusIcon /> 강사 더하기</Button>} />
      {isError ? <p role="alert" className="text-body text-destructive">{error}</p> : null}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {!isSuccess && !isError ? [0, 1, 2, 3].map((index) => <li key={index}><Skeleton className="h-96 w-full" /></li>) : null}
        {data.map(({ id, ...item }, index) => {
          const move = (to: number) => teacher.actions.reorder(moved(data, index, to).map((other) => other.id))
          return (
            <li key={id} className={cn(adminCard, 'flex flex-col', !item.active && 'opacity-60')}>
              <div className="aspect-[2/3] w-full max-sm:w-28 max-sm:self-center">
                {item.photo ? <img src={item.photo.thumb ?? item.photo.url} alt="" className="size-full object-cover" /> : <span aria-hidden="true" className="block size-full border border-border bg-secondary/30" />}
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h2 className="text-title-md font-medium">{item.name}<span className="ml-2 text-label font-normal text-muted-foreground">{item.active ? item.role : '숨김'}</span></h2>
                <p className="mt-1 text-body-sm text-soft-foreground">{item.line}</p>
                <div className="mt-auto flex items-center justify-between pt-4">
                  <span className="flex">
                    <Button type="button" variant="ghost" size="icon" disabled={index === 0} onClick={() => move(index - 1)} aria-label={`${item.name} 앞으로`}><ArrowUpIcon /></Button>
                    <Button type="button" variant="ghost" size="icon" disabled={index === data.length - 1} onClick={() => move(index + 1)} aria-label={`${item.name} 뒤로`}><ArrowDownIcon /></Button>
                  </span>
                  <Button type="button" variant="outline" className="h-10 bg-card" onClick={() => setEditing({ id, teacher: item })} aria-label={`${item.name} 고치기`}>고치기</Button>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
      <Sheet open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <SheetContent side="right" glassVariant="frosted" className="flex w-full flex-col gap-0 bg-card p-0 sm:max-w-xl">
          <SheetHeader className="border-b border-border px-6 py-5">
            <SheetTitle className="text-title-lg">{editing?.id ? `${editing.teacher.name} 고치기` : '강사 더하기'}</SheetTitle>
            <SheetDescription className="sr-only">저장하면 사이트에 바로 보여요.</SheetDescription>
          </SheetHeader>
          {editing ? <TeacherForm key={editing.id} id={editing.id} initial={editing.teacher} onClose={() => setEditing(null)} /> : null}
        </SheetContent>
      </Sheet>
    </AdminPage>
  )
}
