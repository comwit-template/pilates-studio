'use server'

import { memberKeySchema } from '@/lib/studio'
import { createAction } from '@/lib/utils'
import { bookingRepository, passRepository } from '@/server/repository'
import { presentBooking, presentPass, readMemberKey, studioAction } from '@/server/studio'
import type { BookingAPI } from '../types'

const _open: BookingAPI['open'] = (key) =>
  studioAction(async () => {
    const pass = await readMemberKey(memberKeySchema.parse(key))
    if (!pass) return null
    // 전화번호만 알면 누구나 신청할 수 있다. 확인 전에는 그 회원의 다른 횟수권과 예약, 이름을 보여 주지 않는다.
    if (pass.status === 'requested') return { name: '', passes: [presentPass(pass)], bookings: [] }
    const [passes, bookings] = await Promise.all([passRepository.findByMembers([pass.memberId]), bookingRepository.findByMember(pass.memberId)])
    return { name: pass.memberName, passes: passes.map(presentPass), bookings: bookings.map(presentBooking) }
  })

export const open = createAction(_open)
