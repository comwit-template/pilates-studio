'use client'

import { useState } from 'react'
import { clock, minuteOf, WEEKDAYS } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { Chip } from '@/lib/components/ui/chip'
import { TextField } from '@/lib/components/ui/text-field'
import { TimePicker } from '@/lib/components/ui/time-picker'
import { fieldErrors } from '@/lib/form-errors'
import { classSchema, type ClassInput } from '@/lib/studio'
import { NumberInput } from '@/services/admin/_components'
import { useAdminTimetable, type AdminTimetable } from '@/services/admin/state/timetable'

type Option = { value: string; label: string }
function Choices({ label, options, value, onChange }: { label: string; options: Option[]; value: string; onChange(value: string): void }) {
  return (
    <div role="radiogroup" aria-label={label}>
      <p className="text-label font-semibold">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((option) => <Chip key={option.value} variant="outline" role="radio" selected={option.value === value} aria-checked={option.value === value} onClick={() => onChange(option.value)} className="h-10 px-4">{option.label}</Chip>)}
      </div>
    </div>
  )
}

export function ClassForm({ id, initial, table, onClose }: { id: string | null; initial: ClassInput; table: AdminTimetable; onClose(): void }) {
  const timetable = useAdminTimetable((state) => ({ busy: state.busy, actions: state.actions }))
  const [value, setValue] = useState(initial)
  const [error, setError] = useState<string | null>(null)
  const set = (change: Partial<ClassInput>) => {
    setError(null)
    setValue((now) => ({ ...now, ...change }))
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const found = fieldErrors(classSchema, value)
    if (found) return setError(Object.values(found)[0])
    if (await timetable.actions.save(id, value)) onClose()
  }

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-7 overflow-y-auto px-6 py-6">
        <Choices label="요일" options={[1, 2, 3, 4, 5, 6, 0].map((day) => ({ value: String(day), label: WEEKDAYS[day] }))} value={String(value.weekday)} onChange={(day) => set({ weekday: Number(day) })} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="시작"><TimePicker value={clock(value.start)} onChange={(time) => set({ start: minuteOf(time) })} className="h-11 bg-card" /></TextField>
          <NumberInput label="정원" unit="명" value={value.capacity} onChange={(capacity) => set({ capacity })} />
        </div>
        <Choices label="수업" options={table.lessons.map((lesson) => ({ value: lesson.id, label: lesson.name }))} value={value.lessonId} onChange={(lessonId) => set({ lessonId })} />
        <Choices label="강사" options={table.teachers.filter(({ active }) => active).map((teacher) => ({ value: teacher.id, label: teacher.name }))} value={value.teacherId} onChange={(teacherId) => set({ teacherId })} />
        {id ? <Button type="button" variant="ghost" className="h-10 px-0 text-muted-foreground" disabled={timetable.busy} onClick={async () => { if (await timetable.actions.remove(id)) onClose() }}>시간표에서 빼기</Button> : null}
      </div>
      <div className="border-t border-border px-6 py-4">
        {error ? <p role="alert" className="mb-3 text-label text-destructive">{error}</p> : null}
        <div className="flex gap-3">
          <Button type="submit" disabled={timetable.busy} className="h-12 flex-1">{timetable.busy ? '저장하는 중…' : '저장'}</Button>
          <Button type="button" variant="outline" className="h-12 bg-card px-6" onClick={onClose}>닫기</Button>
        </div>
      </div>
    </form>
  )
}
