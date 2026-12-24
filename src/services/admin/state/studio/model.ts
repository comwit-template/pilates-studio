import { model, query } from '@comwit/state'
import type { Studio } from '@/lib/studio'
import { adminStudio } from '@/services/admin/api/studio'
import type { AdminStudioState } from './types'

export const studio = model<AdminStudioState>({
  content: query<Studio | null>({ initialData: null, queryFn: () => adminStudio.find() }),
  busy: false,
})
