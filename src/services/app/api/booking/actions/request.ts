'use server'

import { newCode } from '@/lib/booking'
import { passRequestSchema } from '@/lib/studio'
import { ActionError, createAction } from '@/lib/utils'
import { memberRepository, passRepository } from '@/server/repository'
import { presentPass, readStudio, studioAction } from '@/server/studio'
import type { BookingAPI } from '../types'

const HOUR = 60 * 60 * 1000
/** 한 번호로 한 시간에 받을 신청과, 홈페이지 전체가 한 시간에 받을 신청. */
const PER_PHONE = 3
const PER_SITE = 40

const _request: BookingAPI['request'] = (input) =>
  studioAction(async () => {
    const { productId, name, phone } = passRequestSchema.parse(input)
    const product = (await readStudio()).products.find(({ id }) => id === productId)
    if (!product) throw new ActionError('지금은 팔지 않는 횟수권이에요. 다시 골라 주세요.')
    const since = new Date(Date.now() - HOUR)
    if ((await passRepository.countSince(since)) >= PER_SITE) throw new ActionError('지금은 신청을 더 받을 수 없어요. 전화로 문의해 주세요.')
    const member = await memberRepository.findOrCreate(name, phone)
    if ((await passRepository.countSince(since, member.id)) >= PER_PHONE) throw new ActionError('지금은 신청을 더 받을 수 없어요. 전화로 문의해 주세요.')
    const { kind, name: passName, count, price, days } = product
    const pass = await passRepository.create({ code: newCode(), memberId: member.id, kind, name: passName, count, price, days, status: 'requested', startsOn: null, endsOn: null, consentedAt: new Date() })
    return presentPass(pass)
  })

export const request = createAction(_request)
