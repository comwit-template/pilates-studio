'use server'

import { passRequestSchema } from '@/lib/studio'
import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { memberRepository } from '@/server/repository'
import { studioAction } from '@/server/studio'
import type { AdminMemberAPI } from '../types'

const personSchema = passRequestSchema.pick({ name: true, phone: true })

const _create: AdminMemberAPI['create'] = (name, phone) =>
  studioAction(async () => {
    await requireAdmin()
    const person = personSchema.parse({ name, phone })
    return (await memberRepository.findOrCreate(person.name, person.phone)).id
  })

export const create = createAction(_create)
