'use client'

export * from './types'

import { create } from '@comwit/state'
import { editActions } from './actions/edit'
import { timetable } from './model'
import type { AdminTimetableActions, AdminTimetableState } from './types'

export const useAdminTimetable = create<AdminTimetableState, AdminTimetableActions>(timetable, { actions: [editActions] })
