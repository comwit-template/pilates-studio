import type { Query } from '@comwit/state'
import type { ClassInput } from '@/lib/studio'
import type { AdminTimetable } from '@/services/admin/api/timetable'

export type { AdminTimetable } from '@/services/admin/api/timetable'
export type AdminTimetableState = { table: Query<AdminTimetable | null>; busy: boolean }
/** 저장하면 true. 실패하면 까닭을 알리고 false. */
export type AdminTimetableActions = {
  save(id: string | null, input: ClassInput): Promise<boolean>
  remove(id: string): Promise<boolean>
}
