import { action } from '@comwit/state'
import { popup } from '@/lib/popup'
import type { ClassInput } from '@/lib/studio'
import { adminTimetable } from '@/services/admin/api/timetable'
import { runSave } from '../../run'
import { timetable } from '../model'
import type { AdminTimetableActions } from '../types'

export const editActions = action<AdminTimetableActions>(({ state }) => {
  class EditActions {
    private model = state(timetable)

    save(id: string | null, input: ClassInput) {
      return runSave(this.model, () => adminTimetable.save(id, input), () => this.model.table.refetch(), '시간표를 저장했어요.')
    }

    async remove(id: string) {
      const ok = await popup.confirm({ title: '시간표에서 뺄까요?', description: '매주 열리던 이 수업이 모두 사라져요. 하루만 쉬려면 예약 화면에서 휴강으로 바꿔 주세요.', confirmText: '빼기', cancelText: '그대로 두기', destructive: true })
      return ok ? runSave(this.model, () => adminTimetable.remove(id), () => this.model.table.refetch(), '시간표에서 뺐어요.') : false
    }
  }
  return new EditActions()
})
