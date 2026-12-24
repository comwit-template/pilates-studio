'use server'

import { dayLabel, kstNow, momentOf } from '@/lib/booking'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { bookingRepository, memberRepository } from '@/server/repository'
import { recordId, studioAction } from '@/server/studio'
import type { AdminMemberAPI } from '../types'

const _remove: AdminMemberAPI['remove'] = (id) =>
  studioAction(async () => {
    await requireAdmin()
    const memberId = recordId.parse(id)
    const now = kstNow()
    const [day] = await bookingRepository.upcomingDays(momentOf(now.day, now.minute), { memberId })
    if (day) throw new ActionError(`${dayLabel(day)}에 예약이 있어요. 예약을 취소한 뒤 지워 주세요.`)
    await memberRepository.remove(memberId)
  })

export const remove = createAction(_remove)
