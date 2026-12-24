import { action } from '@comwit/state'
import { toast } from '@/lib/components/ui/toast'
import { popup } from '@/lib/popup'
import { adminBooking, type AdminSession, type RosterItem } from '@/services/admin/api/booking'
import { runSave } from '../../run'
import { booking } from '../model'
import type { AdminBookingActions } from '../types'

export const manageActions = action<AdminBookingActions>(({ state }) => {
  class ManageActions {
    private model = state(booking)

    open(key: string | null) {
      this.model.openKey = key
    }

    async mark({ id, status }: RosterItem, to: 'attended' | 'missed') {
      if (status !== 'booked' && status !== 'attended' && status !== 'missed') return
      await this.save(() => adminBooking.mark(id, status, status === to ? 'booked' : to))
    }

    async cancel({ id, memberName, status }: RosterItem, returned: boolean) {
      const waiting = status === 'waiting'
      const ok = await popup.confirm({
        title: `${memberName} 님의 ${waiting ? '대기를' : '예약을'} 취소할까요?`,
        description: waiting ? '대기 순서에서 빠져요.' : returned ? '1회를 돌려줘요. 대기한 분이 있으면 순서대로 올라와요.' : '1회는 돌려주지 않아요. 대기한 분이 있으면 순서대로 올라와요.',
        confirmText: '취소하기',
        cancelText: '그대로 두기',
        destructive: true,
      })
      if (!ok) return
      let promoted = 0
      const done = await this.save(async () => {
        promoted = await adminBooking.cancel(id, returned)
      })
      if (done) toast.success(promoted ? '취소했어요. 대기한 분이 예약으로 바뀌었으니 연락해 주세요.' : '취소했어요.')
    }

    add({ id, day, state: seats }: AdminSession, memberId: string) {
      return this.save(() => adminBooking.add({ classId: id, day, memberId, wait: seats === 'full' }), seats === 'full' ? '대기에 넣었어요.' : '예약했어요. 1회를 썼어요.')
    }

    async close({ id, day, lesson, roster }: AdminSession, reason: string) {
      const people = roster.filter(({ status }) => status === 'booked' || status === 'waiting').length
      const ok = await popup.confirm({
        title: `${lesson} 수업을 이날만 쉴까요?`,
        description: people ? `예약과 대기 ${people}명을 취소하고 쓴 횟수를 모두 돌려줘요. 회원께는 직접 알려 주세요.` : '시간표에 휴강으로 보여요.',
        confirmText: '휴강하기',
        cancelText: '그대로 두기',
        destructive: true,
      })
      if (ok) await this.save(() => adminBooking.close(id, day, reason), '휴강으로 바꿨어요.')
    }

    async reopen({ id, day }: AdminSession) {
      await this.save(() => adminBooking.reopen(id, day), '다시 예약을 받아요. 취소한 예약은 되살리지 않아요.')
    }

    private save(work: () => Promise<unknown>, done?: string) {
      return runSave(this.model, work, () => this.model.day.refetch(), done)
    }
  }
  return new ManageActions()
})
