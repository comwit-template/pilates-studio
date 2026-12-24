'use server'

import { kstNow, minutesUntil, returnsUse, timeOf } from '@/lib/booking'
import { memberKeySchema } from '@/lib/studio'
import { ActionError, createAction } from '@/lib/utils'
import { bookingRepository } from '@/server/repository'
import { fillSeats, presentBooking, readStudio, recordId, requireMember, studioAction } from '@/server/studio'
import type { BookingAPI } from '../types'

const _cancel: BookingAPI['cancel'] = (key, bookingId) =>
  studioAction(async () => {
    const { memberId } = await requireMember(memberKeySchema.parse(key))
    const row = await bookingRepository.findById(recordId.parse(bookingId))
    if (row?.memberId !== memberId) throw new ActionError('예약을 찾지 못했어요.')
    if (row.status !== 'booked' && row.status !== 'waiting') throw new ActionError('이미 끝났거나 취소한 예약이에요.')
    const [now, start] = [kstNow(), timeOf(row.startsAt)]
    if (minutesUntil(now, row.day, start) <= 0) throw new ActionError('시작한 수업은 취소할 수 없어요.')
    // 대기는 아직 횟수를 쓰지 않았다.
    const returned = row.status === 'waiting' || returnsUse(now, row.day, start, (await readStudio()).booking)
    if (!(await bookingRepository.cancel(row.id, row.status, returned))) throw new ActionError('그 사이 예약이 바뀌었어요. 다시 확인해 주세요.')
    if (row.status === 'booked') await fillSeats(row.classId, row.day)
    return presentBooking({ ...row, status: 'cancelled', returned })
  })

export const cancel = createAction(_cancel)
