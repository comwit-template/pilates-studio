import type { z } from 'zod'
import type { Day, Minute, Now, PassUse, SessionCount, WeekClass } from '@/lib/booking'
import type * as schema from './schema'

export type Studio = z.infer<typeof schema.studioSchema>
export type Lesson = z.infer<typeof schema.lessonSchema>
export type Product = z.infer<typeof schema.productSchema>
export type Kind = Lesson['kind']
export type TeacherInput = z.infer<typeof schema.teacherSchema>
export type ClassInput = z.infer<typeof schema.classSchema>
export type BookingStatus = z.infer<typeof schema.bookingStatus>
export type MemberKey = z.infer<typeof schema.memberKeySchema>
export type BookInput = z.infer<typeof schema.bookSchema>
export type PassRequest = z.infer<typeof schema.passRequestSchema>
export type PassEdit = z.infer<typeof schema.passEditSchema>

/** 손님 화면의 강사 */
export type Teacher = Omit<TeacherInput, 'active'> & { id: string; slug: string }
/** 손님 화면이 쓰는 내용 전부. 수가 적어 한 번에 읽는다. */
export type StudioView = { studio: Studio; teachers: Teacher[]; classes: WeekClass[] }

/** 예약을 받는 기간의 회차별 수. 예약이나 대기, 휴강이 있는 회차만 들어 있다. */
export type WeekCounts = { now: Now; counts: SessionCount[] }

export type Pass = PassUse & { id: string; code: string; name: string; kind: Kind; price: number }
export type Booking = {
  id: string
  classId: string
  day: Day
  start: Minute
  minutes: number
  lesson: string
  teacher: string
  status: BookingStatus
  passId: string
  /** 취소했을 때 횟수를 돌려받았는지 */
  returned: boolean
  /** 대기하다가 자리가 나서 예약으로 바뀌었는지 */
  promoted: boolean
  /** 대기 순서. 1 이 다음 차례다. 대기가 아니면 null. */
  place: number | null
}
/** 본인이 보는 횟수권과 예약 */
export type MemberView = { name: string; passes: Pass[]; bookings: Booking[] }
