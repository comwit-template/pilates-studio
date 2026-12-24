'use server'

import { addDays, closureOn, kstNow, sessionsOn } from '@/lib/booking'
import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { bookingRepository, classRepository, teacherRepository } from '@/server/repository'
import { dayValue, presentBooking, presentClass, readStudio, studioAction } from '@/server/studio'
import type { AdminBookingAPI } from '../types'

const _day: AdminBookingAPI['day'] = (value) =>
  studioAction(async () => {
    await requireAdmin()
    const day = dayValue.parse(value)
    const [studio, teachers, classes, counts, rows] = await Promise.all([
      readStudio(), teacherRepository.findAll(), classRepository.findAll(), classRepository.counts(day, addDays(day, 1)), bookingRepository.findDay(day),
    ])
    const now = kstNow()
    const waits = new Map<string, number>()
    const roster = rows.map((row) => {
      const place = row.status === 'waiting' ? (waits.get(row.classId) ?? 0) + 1 : null
      if (place) waits.set(row.classId, place)
      return { ...presentBooking({ ...row, place }), memberId: row.memberId, memberName: row.memberName, phone: row.phone, memberNote: row.memberNote }
    })
    const sessions = sessionsOn({ classes: classes.map(presentClass), closures: studio.hours.closures, rule: studio.booking }, counts, now, day).map((session) => ({
      ...session,
      lesson: studio.lessons.find(({ id }) => id === session.lessonId)?.name ?? '지운 수업',
      teacher: teachers.find(({ id }) => id === session.teacherId)?.name ?? '',
      roster: roster.filter(({ classId }) => classId === session.id),
    }))
    return { now, day, rest: closureOn(studio.hours.closures, day), sessions }
  })

export const day = createAction(_day)
