'use server'

import { dayLabel, kstNow, momentOf } from '@/lib/booking'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { bookingRepository, classRepository } from '@/server/repository'
import { recordId, studioAction } from '@/server/studio'
import type { AdminTimetableAPI } from '../types'

const _remove: AdminTimetableAPI['remove'] = (id) =>
  studioAction(async () => {
    await requireAdmin()
    const classId = recordId.parse(id)
    const now = kstNow()
    const [day] = await bookingRepository.upcomingDays(momentOf(now.day, now.minute), { classId })
    if (day) throw new ActionError(`${dayLabel(day)}에 예약이 있어요. 예약 화면에서 그날을 휴강으로 바꾼 뒤 빼 주세요.`)
    if (!(await classRepository.remove(classId))) throw new ActionError('이미 뺀 수업이에요.')
  })

export const remove = createAction(_remove)
