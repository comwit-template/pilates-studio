import { resolveActions } from '@/lib/utils'

export * from './types'

import { find } from './actions/find'
import { remove } from './actions/remove'
import { save } from './actions/save'

export const adminTimetable = resolveActions({ find, remove, save })
