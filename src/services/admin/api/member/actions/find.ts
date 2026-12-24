'use server'

import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { bookingRepository, memberRepository, passRepository } from '@/server/repository'
import { presentAdminPass, presentBooking, recordId, studioAction } from '@/server/studio'
import type { AdminMemberAPI } from '../types'

const _find: AdminMemberAPI['find'] = (value) =>
  studioAction(async () => {
    await requireAdmin()
    const row = await memberRepository.findById(recordId.parse(value))
    if (!row) return null
    const [passes, bookings] = await Promise.all([passRepository.findByMembers([row.id]), bookingRepository.findByMember(row.id)])
    const { id, name, phone, note } = row
    return { id, name, phone, note, passes: passes.map(presentAdminPass), bookings: bookings.map(presentBooking) }
  })

export const find = createAction(_find)
