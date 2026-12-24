import { resolveActions } from '@/lib/utils'

export * from './types'

import { approve } from './actions/approve'
import { create } from './actions/create'
import { decline } from './actions/decline'
import { editPass } from './actions/edit-pass'
import { find } from './actions/find'
import { findAll } from './actions/find-all'
import { issue } from './actions/issue'
import { remove } from './actions/remove'
import { requests } from './actions/requests'
import { update } from './actions/update'

export const adminMember = resolveActions({ approve, create, decline, editPass, find, findAll, issue, remove, requests, update })
