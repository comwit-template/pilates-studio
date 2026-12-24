'use server'

import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { classRepository } from '@/server/repository'
import { dayValue, recordId, studioAction } from '@/server/studio'
import type { AdminBookingAPI } from '../types'

const _reopen: AdminBookingAPI['reopen'] = (classId, day) =>
  studioAction(async () => {
    await requireAdmin()
    await classRepository.reopen(recordId.parse(classId), dayValue.parse(day))
  })

export const reopen = createAction(_reopen)
