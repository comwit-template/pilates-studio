import { resolveActions } from '@/lib/utils'

export * from './types'

import { book } from './actions/book'
import { cancel } from './actions/cancel'
import { open } from './actions/open'
import { request } from './actions/request'
import { week } from './actions/week'

export const booking = resolveActions({ week, open, book, cancel, request })
