'use server'

import { z } from 'zod'
import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { teacherRepository } from '@/server/repository'
import { recordId, studioAction } from '@/server/studio'
import type { AdminTeacherAPI } from '../types'

const _reorder: AdminTeacherAPI['reorder'] = (ids) =>
  studioAction(async () => {
    await requireAdmin()
    await teacherRepository.reorder(z.array(recordId).max(100).parse(ids))
  })

export const reorder = createAction(_reorder)
