import { keepPreviousData, model, query } from '@comwit/state'
import type { Day } from '@/lib/booking'
import { adminBooking, type AdminDay } from '@/services/admin/api/booking'
import type { AdminBookingState } from './types'

export const booking = model<AdminBookingState>({
  day: query<AdminDay | null, Day>({ initialData: null, queryFn: (day) => adminBooking.day(day), placeholderData: keepPreviousData }),
  openKey: null,
  busy: false,
})
