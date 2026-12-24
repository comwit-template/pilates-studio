import type { Booking, BookInput, MemberKey, MemberView, Pass, PassRequest, WeekCounts } from '@/lib/studio'

export interface BookingAPI {
  /** 예약을 받는 기간의 회차별 수. 남은 자리만 알 수 있고 누가 예약했는지는 주지 않는다. */
  week: () => Promise<WeekCounts>
  /** 횟수권 번호와 전화번호가 모두 맞을 때만 준다. 센터가 확인하지 않은 신청이면 그 신청만 보인다. */
  open: (key: MemberKey) => Promise<MemberView | null>
  /** 횟수 1회를 써서 자리를 잡는다. wait 면 다 찬 수업에 대기하고 횟수는 아직 쓰지 않는다. */
  book: (input: BookInput) => Promise<Booking>
  /** 기한 안이면 횟수를 돌려주고, 지났으면 자리만 비운다. */
  cancel: (key: MemberKey, bookingId: string) => Promise<Booking>
  /** 횟수권을 신청한다. 센터가 돈을 받고 확인하면 쓸 수 있다. */
  request: (input: PassRequest) => Promise<Pass>
}
