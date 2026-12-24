import type { Query } from '@comwit/state'
import type { PassEdit } from '@/lib/studio'
import type { AdminMember, AdminMemberDetail, AdminPassRequest } from '@/services/admin/api/member'
import type { Pageable } from '@/server/repository/types'

export type { AdminMember, AdminMemberDetail, AdminPass, AdminPassRequest } from '@/services/admin/api/member'
export type MemberListArg = { search: string; page: number }

export type AdminMemberState = {
  arg: MemberListArg
  list: Query<Pageable<AdminMember>, MemberListArg>
  requests: Query<AdminPassRequest[]>
  /** 옆 창에 연 회원 */
  openId: string | null
  detail: Query<AdminMemberDetail | null, string>
  busy: boolean
}
export type AdminMemberActions = {
  show(change: Partial<MemberListArg>): void
  open(id: string | null): void
  /** 만들거나 이미 있는 회원을 열어 준다. */
  create(name: string, phone: string): Promise<boolean>
  update(id: string, values: { name: string; note: string }): Promise<boolean>
  remove(id: string): Promise<void>
  issue(memberId: string, productId: string): Promise<boolean>
  approve(request: AdminPassRequest): Promise<void>
  decline(request: AdminPassRequest): Promise<void>
  editPass(passId: string, values: PassEdit): Promise<boolean>
}
