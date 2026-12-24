import type { Booking, Pass } from '@/lib/studio'

const KEY = 'longline:sample'
/** 이 브라우저의 견본 회원. 횟수권마다 쓴 예약 id 를 남겨 돌려줄 때 지운다. */
export type Kept = { passes: (Pass & { uses: string[] })[]; bookings: Booking[] }
// 저장을 막은 미리보기 창에서도 화면을 끝까지 볼 수 있게 이 창에만 기억해 둔다.
let memory: Kept | null = null

/** 아무것도 하지 않았으면 null. 어디에도 보내지 않는다. */
export function readKept(): Kept | null {
  try {
    const kept = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Kept | null
    return Array.isArray(kept?.passes) && Array.isArray(kept.bookings) ? kept : memory
  } catch {
    return memory
  }
}

export function keep(next: Kept): void {
  memory = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // 저장이 막혀 있으면 이 창에서만 기억한다.
  }
}
