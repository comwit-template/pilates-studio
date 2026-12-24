import type { Query } from '@comwit/state'
import type { Day } from '@/lib/booking'
import type { AdminDay, AdminSession, RosterItem } from '@/services/admin/api/booking'

export type { AdminDay, AdminSession, RosterItem } from '@/services/admin/api/booking'

export type AdminBookingState = {
  day: Query<AdminDay | null, Day>
  /** 옆 창에 연 회차 */
  openKey: string | null
  busy: boolean
}
export type AdminBookingActions = {
  open(key: string | null): void
  /** 같은 단추를 다시 누르면 표시를 지운다. */
  mark(item: RosterItem, to: 'attended' | 'missed'): Promise<void>
  cancel(item: RosterItem, returned: boolean): Promise<void>
  add(session: AdminSession, memberId: string): Promise<boolean>
  close(session: AdminSession, reason: string): Promise<void>
  reopen(session: AdminSession): Promise<void>
}
