import type { Booking, Pass, PassEdit } from '@/lib/studio'
import type { PageRequest, Pageable } from '@/server/repository/types'

export type AdminPass = Pass & { days: number; note: string }
export type AdminMember = { id: string; name: string; phone: string; note: string; passes: AdminPass[] }
export type AdminMemberDetail = AdminMember & { bookings: Booking[] }
/** 아직 확인하지 않은 횟수권 신청 */
export type AdminPassRequest = AdminPass & { memberId: string; memberName: string; phone: string; createdLabel: string }

export interface AdminMemberAPI {
  findAll: (search: string, pageable: PageRequest) => Promise<Pageable<AdminMember>>
  find: (id: string) => Promise<AdminMemberDetail | null>
  /** 확인을 기다리는 횟수권 신청 */
  requests: () => Promise<AdminPassRequest[]>
  /** 전화번호가 이미 있으면 그 회원을 준다. */
  create: (name: string, phone: string) => Promise<string>
  update: (id: string, values: { name: string; note: string }) => Promise<void>
  /** 회원의 횟수권과 예약까지 완전히 지운다. 남은 예약이 있으면 거절한다. */
  remove: (id: string) => Promise<void>
  /** 파는 횟수권 하나를 바로 쓸 수 있게 준다. */
  issue: (memberId: string, productId: string) => Promise<void>
  /** 돈을 받은 신청을 쓸 수 있게 바꾼다. 오늘부터 기한을 센다. */
  approve: (passId: string) => Promise<void>
  decline: (passId: string) => Promise<void>
  /** 횟수, 마지막 날, 멈춤, 메모를 고친다. 이미 쓴 횟수보다 적게 줄일 수 없다. */
  editPass: (passId: string, values: PassEdit) => Promise<void>
}
