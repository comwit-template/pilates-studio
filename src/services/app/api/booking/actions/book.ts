'use server'

import { sessionProblem } from '@/lib/booking'
import { bookSchema } from '@/lib/studio'
import { ActionError, createAction } from '@/lib/utils'
import { enroll, readSession, requireMember, studioAction } from '@/server/studio'
import type { BookingAPI } from '../types'

const _book: BookingAPI['book'] = (input) =>
  studioAction(async () => {
    const { key, classId, day, start, wait } = bookSchema.parse(input)
    const { memberId } = await requireMember(key)
    const place = await readSession(classId, day, start)
    const problem = sessionProblem(place.session, place.studio.booking, place.now, wait)
    if (problem) throw new ActionError(problem)
    return enroll(memberId, place, wait)
  })

export const book = createAction(_book)
