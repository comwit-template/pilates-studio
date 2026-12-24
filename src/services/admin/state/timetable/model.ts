import { model, query } from '@comwit/state'
import { adminTimetable, type AdminTimetable } from '@/services/admin/api/timetable'
import type { AdminTimetableState } from './types'

export const timetable = model<AdminTimetableState>({
  table: query<AdminTimetable | null>({ initialData: null, queryFn: () => adminTimetable.find() }),
  busy: false,
})
