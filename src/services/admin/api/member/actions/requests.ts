'use server'

import { kstDateTime } from '@/lib/kst'
import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { passRepository } from '@/server/repository'
import { presentAdminPass, studioAction } from '@/server/studio'
import type { AdminMemberAPI } from '../types'

const _requests: AdminMemberAPI['requests'] = () =>
  studioAction(async () => {
    await requireAdmin()
    const rows = await passRepository.findRequested()
    return rows.map((row) => ({ ...presentAdminPass(row), memberId: row.memberId, memberName: row.memberName, phone: row.phone, createdLabel: kstDateTime(row.createdAt).slice(0, -3) }))
  })

export const requests = createAction(_requests)
