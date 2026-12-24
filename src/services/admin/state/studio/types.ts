import type { Query } from '@comwit/state'
import type { Studio } from '@/lib/studio'

export type AdminStudioState = { content: Query<Studio | null>; busy: boolean }
export type AdminStudioActions = { save(studio: Studio): Promise<void> }
