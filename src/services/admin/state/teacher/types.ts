import type { Query } from '@comwit/state'
import type { TeacherInput } from '@/lib/studio'
import type { AdminTeacher } from '@/services/admin/api/teacher'

export type { AdminTeacher } from '@/services/admin/api/teacher'
export type AdminTeacherState = { teachers: Query<AdminTeacher[]>; busy: boolean }
export type AdminTeacherActions = {
  /** 저장하면 true. 실패하면 까닭을 알리고 false. */
  save(id: string | null, teacher: TeacherInput): Promise<boolean>
  reorder(ids: string[]): Promise<void>
}
