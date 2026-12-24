import { model, query } from '@comwit/state'
import { adminTeacher, type AdminTeacher } from '@/services/admin/api/teacher'
import type { AdminTeacherState } from './types'

export const teacher = model<AdminTeacherState>({
  teachers: query<AdminTeacher[]>({ initialData: [], queryFn: () => adminTeacher.findAll() }),
  busy: false,
})
