import type { TeacherInput } from '@/lib/studio'

export type AdminTeacher = TeacherInput & { id: string }

export interface AdminTeacherAPI {
  /** 숨긴 강사까지 모두, 보이는 차례대로 */
  findAll: () => Promise<AdminTeacher[]>
  /** id 가 null 이면 새 강사를 맨 뒤에 만든다. */
  save: (id: string | null, teacher: TeacherInput) => Promise<void>
  reorder: (ids: string[]) => Promise<void>
}
