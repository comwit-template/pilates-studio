'use client'

import { useState } from 'react'
import { Button } from '@/lib/components/ui/button'
import { Label } from '@/lib/components/ui/label'
import { Switch } from '@/lib/components/ui/switch'
import { fieldErrors } from '@/lib/form-errors'
import { teacherSchema, type TeacherInput } from '@/lib/studio'
import { ImageField, TextInput } from '@/services/admin/_components'
import { useAdminTeacher } from '@/services/admin/state/teacher'

export function TeacherForm({ id, initial, onClose }: { id: string | null; initial: TeacherInput; onClose(): void }) {
  const admin = useAdminTeacher((state) => ({ busy: state.busy, actions: state.actions }))
  const [teacher, setTeacher] = useState(initial)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const set = (change: Partial<TeacherInput>) => {
    setErrors({})
    setTeacher((now) => ({ ...now, ...change }))
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!teacher.photo.url) return setErrors({ photo: '사진을 골라 주세요.' })
    const value = { ...teacher, career: teacher.career.map((line) => line.trim()).filter(Boolean) }
    const found = fieldErrors(teacherSchema, value)
    setErrors(found ?? {})
    if (!found && (await admin.actions.save(id, value))) onClose()
  }
  const problem = Object.values(errors)[0]

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
        <ImageField label="사진 (세로 2:3 전신)" image={teacher.photo.url ? teacher.photo : null} onChange={(photo) => photo && set({ photo })} error={errors.photo} />
        <p className="text-body-sm text-muted-foreground">모두 같은 벽 앞에서 머리 높이를 맞춰 찍으면 첫 화면에서 벽이 한 줄로 이어져요.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="이름" value={teacher.name} onChange={(name) => set({ name })} error={errors.name} />
          <TextInput label="직함" value={teacher.role} onChange={(role) => set({ role })} error={errors.role} />
        </div>
        <TextInput label="한 줄 소개" value={teacher.line} onChange={(line) => set({ line })} error={errors.line} />
        <TextInput label="소개" multiline value={teacher.intro} onChange={(intro) => set({ intro })} error={errors.intro} />
        <TextInput label="자격과 경력" multiline helperText="한 줄에 하나씩, 확인한 것만 적어 주세요." value={teacher.career.join('\n')} onChange={(value) => set({ career: value.split('\n') })} error={errors.career} />
        <Label className="flex min-h-11 items-center justify-between gap-3 text-body font-medium">사이트에 보이기<Switch checked={teacher.active} onCheckedChange={(active) => set({ active })} /></Label>
      </div>
      <div className="border-t border-border px-6 py-4">
        {problem ? <p role="alert" className="mb-3 text-label text-destructive">{problem}</p> : null}
        <div className="flex gap-3">
          <Button type="submit" disabled={admin.busy} className="h-12 flex-1">{admin.busy ? '저장하는 중…' : '저장'}</Button>
          <Button type="button" variant="outline" className="h-12 bg-card px-6" onClick={onClose}>닫기</Button>
        </div>
      </div>
    </form>
  )
}
