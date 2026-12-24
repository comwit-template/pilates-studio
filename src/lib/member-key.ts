import type { MemberKey } from '@/lib/studio'

const KEY = 'longline:member'

/** 이 기기에 적어 둔 횟수권 번호와 전화번호. 가입이 없어서 다시 올 때 이것으로 내 예약을 연다. */
export function readMemberKey(): MemberKey | null {
  try {
    const key = JSON.parse(localStorage.getItem(KEY) ?? 'null') as MemberKey | null
    return typeof key?.code === 'string' && typeof key.phone === 'string' ? key : null
  } catch {
    return null
  }
}
export function writeMemberKey(key: MemberKey | null): void {
  try {
    if (key) localStorage.setItem(KEY, JSON.stringify(key))
    else localStorage.removeItem(KEY)
  } catch {
    // 저장이 막혀 있으면 이번 방문에서만 쓴다.
  }
}
