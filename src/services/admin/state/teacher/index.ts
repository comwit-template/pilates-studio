'use client'

export * from './types'

import { create } from '@comwit/state'
import { manageActions } from './actions/manage'
import { teacher } from './model'
import type { AdminTeacherActions, AdminTeacherState } from './types'

export const useAdminTeacher = create<AdminTeacherState, AdminTeacherActions>(teacher, { actions: [manageActions] })
