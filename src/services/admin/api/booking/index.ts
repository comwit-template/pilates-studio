import { resolveActions } from '@/lib/utils'

export * from './types'

import { add } from './actions/add'
import { cancel } from './actions/cancel'
import { close } from './actions/close'
import { day } from './actions/day'
import { mark } from './actions/mark'
import { reopen } from './actions/reopen'

export const adminBooking = resolveActions({ add, cancel, close, day, mark, reopen })
