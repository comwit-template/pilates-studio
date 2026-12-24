import type { Day, Now, Session } from '@/lib/booking'
import type { Booking } from '@/lib/studio'

/** 출석부 한 줄 */
export type RosterItem = Booking & { memberId: string; memberName: string; phone: string; memberNote: string }
export type AdminSession = Session & { lesson: string; teacher: string; roster: RosterItem[] }
export type AdminDay = { now: Now; day: Day; rest: string | null; sessions: AdminSession[] }
type Mark = 'booked' | 'attended' | 'missed'

export interface AdminBookingAPI {
  /** 하루의 수업과 출석부. 지난 날도 볼 수 있다. */
  day: (day: Day) => Promise<AdminDay>
  /** from 은 화면에서 보던 상태. 그 사이 바뀌었으면 거절한다. */
  mark: (id: string, from: Mark, to: Mark) => Promise<void>
  /** 회원 대신 예약한다. 정원과 횟수는 똑같이 지키고, 예약 마감 시간만 보지 않는다. */
  add: (input: { classId: string; day: Day; memberId: string; wait: boolean }) => Promise<void>
  /** returned 면 취소 기한이 지났어도 횟수를 돌려준다. 자리가 비면 대기한 분을 올리고 올린 수를 준다. */
  cancel: (id: string, returned: boolean) => Promise<number>
  /** 이날만 쉰다. 예약한 분 모두에게 횟수를 돌려주고 취소한 수를 준다. */
  close: (classId: string, day: Day, reason: string) => Promise<number>
  reopen: (classId: string, day: Day) => Promise<void>
}
