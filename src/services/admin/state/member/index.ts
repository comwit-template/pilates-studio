'use client'

export * from './types'

import { create } from '@comwit/state'
import { manageActions } from './actions/manage'
import { member } from './model'
import type { AdminMemberActions, AdminMemberState } from './types'

export const useAdminMember = create<AdminMemberState, AdminMemberActions>(member, { actions: [manageActions] })
