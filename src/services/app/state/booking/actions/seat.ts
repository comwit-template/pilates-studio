import { action } from '@comwit/state'
import { toast } from '@/lib/components/ui/toast'
import { popup } from '@/lib/popup'
import type { Booking, ClassSession } from '@/lib/studio'
import { bookingApi, currentKey } from '../../source'
import { booking } from '../model'
import type { BookingActions } from '../types'

const reason = (error: unknown) => (error instanceof Error ? error.message : '문제가 생겼어요. 다시 시도해 주세요.')

export const seatActions = action<Pick<BookingActions, 'book' | 'cancel'>>(({ state }) => {
  class SeatActions {
    private model = state(booking)

    async book({ id, day, start, state: seats }: ClassSession) {
      const key = currentKey()
      if (!key || this.model.busy) return false
      return this.run(() => bookingApi.book({ key, classId: id, day, start, wait: seats === 'full' }))
    }

    async cancel(item: Booking, returns: boolean) {
      const key = currentKey()
      if (!key || this.model.busy) return
      const waiting = item.status === 'waiting'
      const ok = await popup.confirm({
        title: waiting ? '대기를 취소할까요?' : '예약을 취소할까요?',
        description: waiting ? '순서가 사라져요. 아직 횟수는 쓰지 않았어요.' : returns ? '1회가 그대로 돌아와요.' : '취소 기한이 지나 1회는 돌아오지 않아요.',
        confirmText: waiting ? '대기 취소' : '예약 취소',
        cancelText: '그대로 두기',
        destructive: !waiting && !returns,
      })
      if (ok) await this.run(() => bookingApi.cancel(key, item.id))
    }

    private async run(work: () => Promise<unknown>): Promise<boolean> {
      this.model.busy = true
      try {
        await work()
        return true
      } catch (error) {
        toast.error(reason(error))
        return false
      } finally {
        // 남은 자리와 횟수를 바로 맞춘다. 거절됐다면 그 사이 바뀐 모습을 보여 준다.
        await Promise.all([this.model.week.refetch(), this.model.member.refetch()])
        this.model.busy = false
      }
    }
  }
  return new SeatActions()
})
