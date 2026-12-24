import { keepPreviousData, model, query } from '@comwit/state'
import { adminMember, type AdminMember, type AdminMemberDetail, type AdminPassRequest } from '@/services/admin/api/member'
import type { Pageable } from '@/server/repository/types'
import type { AdminMemberState, MemberListArg } from './types'

export const member = model<AdminMemberState>({
  arg: { search: '', page: 1 },
  list: query<Pageable<AdminMember>, MemberListArg>({
    initialData: { items: [], total: 0, page: 1, limit: 20, totalPages: 0 },
    queryFn: ({ search, page }) => adminMember.findAll(search, { page, limit: 20 }),
    placeholderData: keepPreviousData,
  }),
  requests: query<AdminPassRequest[]>({ initialData: [], queryFn: () => adminMember.requests() }),
  openId: null,
  detail: query<AdminMemberDetail | null, string>({ initialData: null, queryFn: (id) => adminMember.find(id) }),
  busy: false,
})
