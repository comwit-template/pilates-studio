'use server'

import { passEditSchema } from '@/lib/studio'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { passRepository } from '@/server/repository'
import { recordId, studioAction } from '@/server/studio'
import type { AdminMemberAPI } from '../types'

const _editPass: AdminMemberAPI['editPass'] = (passId, input) =>
  studioAction(async () => {
    await requireAdmin()
    const values = passEditSchema.parse(input)
    const pass = await passRepository.findById(recordId.parse(passId))
    if (!pass || pass.status === 'requested') throw new ActionError('횟수권을 찾지 못했어요.')
    if (values.count < pass.used) throw new ActionError(`이미 ${pass.used}회를 썼어요. 그보다 적게 줄일 수 없어요.`)
    if (!(await passRepository.update(pass.id, pass.status, values))) throw new ActionError('그 사이 횟수권이 바뀌었어요. 새로 열어 주세요.')
  })

export const editPass = createAction(_editPass)
