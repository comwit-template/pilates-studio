'use server'

import { closureOn, dayLabel, kstNow, momentOf } from '@/lib/booking'
import { studioSchema } from '@/lib/studio'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { bookingRepository, classRepository, siteRepository } from '@/server/repository'
import { assertUploaded, readStudio, studioAction } from '@/server/studio'
import type { AdminStudioAPI } from '../types'

const _save: AdminStudioAPI['save'] = (input) =>
  studioAction(async () => {
    await requireAdmin()
    const studio = studioSchema.parse(input)
    assertUploaded(studio)
    const now = kstNow()
    const [before, classes, upcoming] = await Promise.all([readStudio(), classRepository.findAll(), bookingRepository.upcomingDays(momentOf(now.day, now.minute))])
    const lost = upcoming.find((day) => closureOn(before.hours.closures, day) === null && closureOn(studio.hours.closures, day) !== null)
    if (lost) throw new ActionError(`${dayLabel(lost)}에 예약이 있어요. 예약 화면에서 그날 수업을 휴강으로 바꾼 뒤 쉬는 날로 정해 주세요.`)
    for (const { id, name, kind } of before.lessons) {
      const after = studio.lessons.find((lesson) => lesson.id === id)
      if (after?.kind !== kind && classes.some(({ lessonId }) => lessonId === id))
        throw new ActionError(`‘${name}’ 수업이 시간표에 있어요. 시간표에서 먼저 뺀 뒤 ${after ? '그룹과 개인을 바꿔' : '지워'} 주세요.`)
    }
    await siteRepository.save(studio)
  })

export const save = createAction(_save)
