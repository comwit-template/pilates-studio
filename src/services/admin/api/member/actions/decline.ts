'use server'

import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { passRepository } from '@/server/repository'
import { recordId, studioAction } from '@/server/studio'
import type { AdminMemberAPI } from '../types'

const _decline: AdminMemberAPI['decline'] = (passId) =>
  studioAction(async () => {
    await requireAdmin()
    if (!(await passRepository.removeRequested(recordId.parse(passId)))) throw new ActionError('이미 확인했거나 지운 신청이에요.')
  })

export const decline = createAction(_decline)
