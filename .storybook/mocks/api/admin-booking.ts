import { fn } from 'storybook/test'
import type { AdminBookingAPI } from '../../../src/services/admin/api/booking'
import { data, dayOf, rosterOn } from './admin-data'

const pick = (id: string) => [...data.days.values()].flat().find((item) => item.id === id)

export const adminBooking = {
  day: fn<AdminBookingAPI['day']>(async (day) => structuredClone(dayOf(day))),
  mark: fn<AdminBookingAPI['mark']>(async (id, _from, to) => {
    const item = pick(id)
    if (item) item.status = to
  }),
  add: fn<AdminBookingAPI['add']>(async ({ classId, day, memberId, wait }) => {
    const { sessions } = dayOf(day)
    const session = sessions.find(({ id }) => id === classId)!
    const member = data.members.find(({ id }) => id === memberId)!
    rosterOn(day).push({
      id: `${classId}${day}${memberId}`, classId, day, start: session.start, minutes: 50, lesson: session.lesson, teacher: session.teacher, status: wait ? 'waiting' : 'booked', passId: member.passes[0].id,
      returned: false, promoted: false, place: wait ? session.waiting + 1 : null, memberId, memberName: member.name, phone: member.phone, memberNote: member.note,
    })
  }),
  cancel: fn<AdminBookingAPI['cancel']>(async (id, returned) => {
    const item = pick(id)
    if (item) Object.assign(item, { status: 'cancelled', returned, place: null })
    return 0
  }),
  close: fn<AdminBookingAPI['close']>(async (classId, day, reason) => {
    data.closed.set(`${classId}@${day}`, reason || '휴강')
    const mine = rosterOn(day).filter((item) => item.classId === classId)
    for (const item of mine) Object.assign(item, { status: 'cancelled', returned: true, place: null })
    return mine.length
  }),
  reopen: fn<AdminBookingAPI['reopen']>(async (classId, day) => {
    data.closed.delete(`${classId}@${day}`)
  }),
} satisfies AdminBookingAPI
