import type { WeekClass } from '@/lib/booking'
import type { ClassInput, Lesson } from '@/lib/studio'

export type AdminTimetable = { classes: WeekClass[]; lessons: Lesson[]; teachers: { id: string; name: string; active: boolean }[] }

export interface AdminTimetableAPI {
  find: () => Promise<AdminTimetable>
  /** id 가 null 이면 새 수업을 넣는다. 예약이 남은 수업은 요일, 시각, 종류를 바꿀 수 없다. 정원을 늘리면 대기한 분을 올린다. */
  save: (id: string | null, input: ClassInput) => Promise<void>
  /** 시간표에서 뺀다. 예약이 남아 있으면 거절한다. */
  remove: (id: string) => Promise<void>
}
