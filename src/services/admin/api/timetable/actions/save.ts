'use server'

import { clockLabel, dayLabel, kstNow, momentOf, WEEKDAYS } from '@/lib/booking'
import { classSchema } from '@/lib/studio'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { bookingRepository, classRepository, teacherRepository } from '@/server/repository'
import { fillSeats, readStudio, recordId, studioAction } from '@/server/studio'
import type { AdminTimetableAPI } from '../types'

const _save: AdminTimetableAPI['save'] = (id, input) =>
  studioAction(async () => {
    await requireAdmin()
    const values = classSchema.parse(input)
    const [{ lessons }, teacher, classes] = await Promise.all([readStudio(), teacherRepository.findById(values.teacherId), classRepository.findAll()])
    const lesson = lessons.find((item) => item.id === values.lessonId)
    if (!lesson) throw new ActionError('수업 종류를 골라 주세요.')
    if (!teacher?.active) throw new ActionError('강사를 골라 주세요.')
    const minutes = (lessonId: string) => lessons.find((item) => item.id === lessonId)?.minutes ?? 0
    const clash = classes.find(
      (other) => other.id !== id && other.teacherId === teacher.id && other.weekday === values.weekday && other.start < values.start + lesson.minutes && values.start < other.start + minutes(other.lessonId),
    )
    if (clash) throw new ActionError(`${teacher.name} 강사는 ${WEEKDAYS[clash.weekday]}요일 ${clockLabel(clash.start)}에 다른 수업이 있어요.`)
    if (id === null) {
      await classRepository.create(values)
      return
    }
    const classId = recordId.parse(id)
    const before = classes.find((item) => item.id === classId)
    if (!before) throw new ActionError('수업을 찾지 못했어요.')
    const now = kstNow()
    const moment = momentOf(now.day, now.minute)
    if (before.weekday !== values.weekday || before.start !== values.start || before.lessonId !== values.lessonId) {
      const [day] = await bookingRepository.upcomingDays(moment, { classId })
      if (day) throw new ActionError(`${dayLabel(day)}에 예약이 있어요. 새 수업을 따로 넣고, 이 수업은 예약이 끝난 뒤 빼 주세요.`)
    }
    if (!(await classRepository.update(classId, values, { lesson: lesson.name, teacher: teacher.name, minutes: lesson.minutes }, moment))) throw new ActionError('수업을 찾지 못했어요.')
    if (values.capacity > before.capacity) for (const { day } of await bookingRepository.waitingDays(classId, moment)) await fillSeats(classId, day)
  })

export const save = createAction(_save)
