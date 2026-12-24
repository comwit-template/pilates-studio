'use server'

import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { readStudio, studioAction } from '@/server/studio'
import type { AdminStudioAPI } from '../types'

const _find: AdminStudioAPI['find'] = () =>
  studioAction(async () => {
    await requireAdmin()
    return readStudio()
  })

export const find = createAction(_find)
