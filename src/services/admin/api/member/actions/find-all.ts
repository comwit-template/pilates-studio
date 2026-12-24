'use server'

import { z } from 'zod'
import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { memberRepository, passRepository } from '@/server/repository'
import { pageRequest, presentAdminPass, studioAction } from '@/server/studio'
import type { AdminMemberAPI } from '../types'

const _findAll: AdminMemberAPI['findAll'] = (search, pageable) =>
  studioAction(async () => {
    await requireAdmin()
    const page = await memberRepository.findAll(z.string().max(40).parse(search), pageRequest.parse(pageable))
    const passes = await passRepository.findByMembers(page.items.map(({ id }) => id))
    return { ...page, items: page.items.map(({ id, name, phone, note }) => ({ id, name, phone, note, passes: passes.filter(({ memberId }) => memberId === id).map(presentAdminPass) })) }
  })

export const findAll = createAction(_findAll)
