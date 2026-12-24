'use server'

import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { teacherRepository } from '@/server/repository'
import { presentTeacherInput, studioAction } from '@/server/studio'
import type { AdminTeacherAPI } from '../types'

const _findAll: AdminTeacherAPI['findAll'] = () =>
  studioAction(async () => {
    await requireAdmin()
    return (await teacherRepository.findAll()).map((row) => ({ ...presentTeacherInput(row), id: row.id }))
  })

export const findAll = createAction(_findAll)
