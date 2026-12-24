'use server'

import { kstToday, passEnd } from '@/lib/booking'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { passRepository } from '@/server/repository'
import { recordId, studioAction } from '@/server/studio'
import type { AdminMemberAPI } from '../types'

const _approve: AdminMemberAPI['approve'] = (passId) =>
  studioAction(async () => {
    await requireAdmin()
    const pass = await passRepository.findById(recordId.parse(passId))
    const today = kstToday()
    if (!pass || !(await passRepository.update(pass.id, 'requested', { status: 'active', startsOn: today, endsOn: passEnd(today, pass.days) })))
      throw new ActionError('이미 확인했거나 지운 신청이에요.')
  })

export const approve = createAction(_approve)
