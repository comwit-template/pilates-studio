'use server'

import { z } from 'zod'
import { kstNow } from '@/lib/booking'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { classRepository } from '@/server/repository'
import { dayValue, readSession, recordId, studioAction } from '@/server/studio'
import type { AdminBookingAPI } from '../types'

const _close: AdminBookingAPI['close'] = (id, value, reason) =>
  studioAction(async () => {
    await requireAdmin()
    const [classId, day] = [recordId.parse(id), dayValue.parse(value)]
    if (day < kstNow().day) throw new ActionError('지난 날은 바꿀 수 없어요.')
    await readSession(classId, day)
    return classRepository.close(classId, day, z.string().trim().max(20, '까닭은 20자까지 쓸 수 있어요.').parse(reason))
  })

export const close = createAction(_close)
