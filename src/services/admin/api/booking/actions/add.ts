'use server'

import { z } from 'zod'
import { sessionProblem } from '@/lib/booking'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { dayValue, enroll, readSession, recordId, studioAction } from '@/server/studio'
import type { AdminBookingAPI } from '../types'

const inputSchema = z.object({ classId: recordId, day: dayValue, memberId: recordId, wait: z.boolean() })

const _add: AdminBookingAPI['add'] = (input) =>
  studioAction(async () => {
    await requireAdmin()
    const { classId, day, memberId, wait } = inputSchema.parse(input)
    const place = await readSession(classId, day)
    const { session, studio, now } = place
    // 전화로 받은 예약이라 마감과 예약 받는 기간은 보지 않는다. 휴강과 정원은 그대로 본다.
    const seen = session.state === 'over' ? { ...session, state: session.left ? ('open' as const) : ('full' as const) } : session
    const problem = sessionProblem({ ...seen, day: now.day }, studio.booking, now, wait)
    if (problem) throw new ActionError(problem)
    await enroll(memberId, place, wait)
  })

export const add = createAction(_add)
