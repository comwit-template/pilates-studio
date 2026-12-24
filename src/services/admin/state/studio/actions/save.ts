import { action } from '@comwit/state'
import type { Studio } from '@/lib/studio'
import { adminStudio } from '@/services/admin/api/studio'
import { runSave } from '../../run'
import { studio } from '../model'
import type { AdminStudioActions } from '../types'

export const saveActions = action<AdminStudioActions>(({ state }) => {
  class SaveActions {
    private model = state(studio)

    async save(input: Studio) {
      await runSave(this.model, () => adminStudio.save(input), () => this.model.content.refetch(), '저장했어요. 사이트에 바로 보여요.')
    }
  }
  return new SaveActions()
})
