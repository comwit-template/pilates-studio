import { action } from '@comwit/state'
import { toast } from '@/lib/components/ui/toast'
import { writeMemberKey } from '@/lib/member-key'
import { sampleSite } from '@/lib/site-mode'
import type { MemberKey, PassRequest } from '@/lib/studio'
import { bookingApi } from '../../source'
import { booking } from '../model'
import type { BookingActions } from '../types'

export const memberActions = action<Pick<BookingActions, 'connect' | 'disconnect' | 'request'>>(({ state }) => {
  class MemberActions {
    private model = state(booking)

    async connect(key: MemberKey) {
      const found = await this.run(() => bookingApi.open(key))
      if (!found) return false
      writeMemberKey(key)
      await this.model.member.refetch()
      return true
    }

    async disconnect() {
      writeMemberKey(null)
      await this.model.member.refetch()
    }

    async request(input: PassRequest) {
      const pass = await this.run(() => bookingApi.request(input))
      if (!pass) return null
      // 이미 쓰던 횟수권이 연결돼 있으면 그대로 둔다. 새 번호는 센터가 확인해야 쓸 수 있다.
      if (!sampleSite && !this.model.member.data) writeMemberKey({ code: pass.code, phone: input.phone })
      await this.model.member.refetch()
      return pass
    }

    private async run<T>(work: () => Promise<T>): Promise<T | null> {
      if (this.model.busy) return null
      this.model.busy = true
      try {
        return await work()
      } catch (error) {
        toast.error(error instanceof Error ? error.message : '횟수권 정보를 확인하지 못했습니다. 다시 시도해 주세요.')
        return null
      } finally {
        this.model.busy = false
      }
    }
  }
  return new MemberActions()
})
