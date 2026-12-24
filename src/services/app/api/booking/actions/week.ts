'use server'

import { addDays, kstNow } from '@/lib/booking'
import { createAction } from '@/lib/utils'
import { classRepository } from '@/server/repository'
import { readStudio, studioAction } from '@/server/studio'
import type { BookingAPI } from '../types'

const _week: BookingAPI['week'] = () =>
  studioAction(async () => {
    const { booking } = await readStudio()
    const now = kstNow()
    return { now, counts: await classRepository.counts(now.day, addDays(now.day, booking.days)) }
  })

export const week = createAction(_week)
