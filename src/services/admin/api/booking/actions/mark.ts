'use server'

import { z } from 'zod'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { bookingRepository } from '@/server/repository'
import { recordId, studioAction } from '@/server/studio'
import type { AdminBookingAPI } from '../types'

const state = z.enum(['booked', 'attended', 'missed'])

const _mark: AdminBookingAPI['mark'] = (id, from, to) =>
  studioAction(async () => {
    await requireAdmin()
    if (!(await bookingRepository.mark(recordId.parse(id), state.parse(from), state.parse(to)))) throw new ActionError('그 사이 상태가 바뀌었어요. 새로 열어 주세요.')
  })

export const mark = createAction(_mark)
