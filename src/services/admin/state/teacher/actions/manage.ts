import { action } from '@comwit/state'
import type { TeacherInput } from '@/lib/studio'
import { adminTeacher } from '@/services/admin/api/teacher'
import { runSave } from '../../run'
import { teacher } from '../model'
import type { AdminTeacherActions } from '../types'

export const manageActions = action<AdminTeacherActions>(({ state }) => {
  class ManageActions {
    private model = state(teacher)

    save(id: string | null, input: TeacherInput) {
      return runSave(this.model, () => adminTeacher.save(id, input), () => this.model.teachers.refetch(), '저장했어요. 사이트에 바로 보여요.')
    }
    async reorder(ids: string[]) {
      await runSave(this.model, () => adminTeacher.reorder(ids), () => this.model.teachers.refetch())
    }
  }
  return new ManageActions()
})
