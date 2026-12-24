'use server'

import { z } from 'zod'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { memberRepository } from '@/server/repository'
import { recordId, studioAction } from '@/server/studio'
import type { AdminMemberAPI } from '../types'

const valuesSchema = z.object({
  name: z.string().trim().min(1, '이름 칸을 채워 주세요.').max(20, '이름은 20자까지 쓸 수 있어요.'),
  note: z.string().trim().max(500, '메모는 500자까지 쓸 수 있어요.'),
})

const _update: AdminMemberAPI['update'] = (id, values) =>
  studioAction(async () => {
    await requireAdmin()
    if (!(await memberRepository.update(recordId.parse(id), valuesSchema.parse(values)))) throw new ActionError('회원을 찾지 못했어요.')
  })

export const update = createAction(_update)
