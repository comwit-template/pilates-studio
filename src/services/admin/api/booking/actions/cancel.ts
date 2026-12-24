'use server'

import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { bookingRepository } from '@/server/repository'
import { fillSeats, recordId, studioAction } from '@/server/studio'
import type { AdminBookingAPI } from '../types'

const _cancel: AdminBookingAPI['cancel'] = (id, returned) =>
  studioAction(async () => {
    await requireAdmin()
    const row = await bookingRepository.findById(recordId.parse(id))
    if (!row || (row.status !== 'booked' && row.status !== 'waiting')) throw new ActionError('이미 끝났거나 취소한 예약이에요.')
    if (!(await bookingRepository.cancel(row.id, row.status, row.status === 'waiting' || returned === true))) throw new ActionError('그 사이 상태가 바뀌었어요. 새로 열어 주세요.')
    return row.status === 'booked' ? fillSeats(row.classId, row.day) : 0
  })

export const cancel = createAction(_cancel)
