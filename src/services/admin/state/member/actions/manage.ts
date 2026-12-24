import { action } from '@comwit/state'
import { popup } from '@/lib/popup'
import type { PassEdit } from '@/lib/studio'
import { adminMember, type AdminPassRequest } from '@/services/admin/api/member'
import { runSave } from '../../run'
import { member } from '../model'
import type { AdminMemberActions, MemberListArg } from '../types'

export const manageActions = action<AdminMemberActions>(({ state }) => {
  class ManageActions {
    private model = state(member)

    show(change: Partial<MemberListArg>) {
      this.model.arg = { ...this.model.arg, page: 1, ...change }
    }
    open(id: string | null) {
      this.model.openId = id
    }

    create(name: string, phone: string) {
      return this.save(async () => {
        this.model.openId = await adminMember.create(name, phone)
      })
    }
    update(id: string, values: { name: string; note: string }) {
      return this.save(() => adminMember.update(id, values), '저장했어요.')
    }

    async remove(id: string) {
      const ok = await popup.confirm({ title: '회원을 완전히 지울까요?', description: '이름, 전화번호, 횟수권, 지난 예약까지 사라지고 되돌릴 수 없어요.', confirmText: '지우기', cancelText: '그대로 두기', destructive: true })
      if (!ok) return
      await this.save(async () => {
        await adminMember.remove(id)
        this.model.openId = null
      }, '지웠어요.')
    }

    issue(memberId: string, productId: string) {
      return this.save(() => adminMember.issue(memberId, productId), '횟수권을 넣었어요. 번호를 회원께 알려 주세요.')
    }

    async approve({ id, name, memberName, price }: AdminPassRequest) {
      const ok = await popup.confirm({ title: `${memberName} 님께 ${name} 횟수권을 열어 줄까요?`, description: `${price.toLocaleString('ko-KR')}원을 받았는지 확인해 주세요. 오늘부터 기한을 세요.`, confirmText: '열어 주기', cancelText: '아직이에요' })
      if (ok) await this.save(() => adminMember.approve(id), '이제 예약할 수 있어요.')
    }
    async decline({ id, memberName }: AdminPassRequest) {
      const ok = await popup.confirm({ title: `${memberName} 님의 신청을 지울까요?`, description: '되돌릴 수 없어요.', confirmText: '지우기', cancelText: '그대로 두기', destructive: true })
      if (ok) await this.save(() => adminMember.decline(id), '신청을 지웠어요.')
    }

    editPass(passId: string, values: PassEdit) {
      return this.save(() => adminMember.editPass(passId, values), '횟수권을 고쳤어요.')
    }

    private save(work: () => Promise<unknown>, done?: string) {
      const refresh = () => Promise.all([this.model.list.refetch(), this.model.requests.refetch(), this.model.openId && this.model.detail.refetch()])
      return runSave(this.model, work, refresh, done)
    }
  }
  return new ManageActions()
})
