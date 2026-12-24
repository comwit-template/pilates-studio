import type { Query } from '@comwit/state'
import type { Booking, ClassSession, MemberKey, MemberView, Pass, PassRequest, WeekCounts } from '@/lib/studio'

export type BookingState = {
  /** 지금이 언제인지에 달려 있어 서버 HTML 에 담지 않고 브라우저에서 읽는다(.load()). */
  week: Query<WeekCounts | null>
  /** 이 기기에 적어 둔 번호로 연 내 횟수권과 예약. 번호가 없으면 null. */
  member: Query<MemberView | null>
  busy: boolean
}

export type BookingActions = {
  /** 1회를 써서 예약하거나, 다 찬 수업에 대기한다. 되면 true. 실패하면 까닭을 알리고 시간표를 새로 읽는다. */
  book(session: ClassSession): Promise<boolean>
  /** 횟수가 돌아오는지 먼저 알리고 묻는다. */
  cancel(booking: Booking, returns: boolean): Promise<void>
  /** 횟수권 번호와 전화번호로 내 예약을 연다. 맞지 않으면 false. */
  connect(key: MemberKey): Promise<boolean>
  disconnect(): Promise<void>
  /** 횟수권을 신청하고 받은 번호로 바로 연결한다. */
  request(input: PassRequest): Promise<Pass | null>
}
