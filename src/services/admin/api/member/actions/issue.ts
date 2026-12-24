'use server'

import { kstToday, newCode, passEnd } from '@/lib/booking'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { memberRepository, passRepository } from '@/server/repository'
import { readStudio, recordId, studioAction } from '@/server/studio'
import type { AdminMemberAPI } from '../types'

const _issue: AdminMemberAPI['issue'] = (memberId, productId) =>
  studioAction(async () => {
    await requireAdmin()
    const [member, { products }] = await Promise.all([memberRepository.findById(recordId.parse(memberId)), readStudio()])
    const product = products.find(({ id }) => id === productId)
    if (!member || !product) throw new ActionError('횟수권을 다시 골라 주세요.')
    const today = kstToday()
    const { kind, name, count, price, days } = product
    await passRepository.create({ code: newCode(), memberId: member.id, kind, name, count, price, days, status: 'active', startsOn: today, endsOn: passEnd(today, days), consentedAt: null })
  })

export const issue = createAction(_issue)
