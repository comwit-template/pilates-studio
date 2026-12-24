import { model, query } from '@comwit/state'
import type { MemberView, WeekCounts } from '@/lib/studio'
import { bookingApi, currentKey } from '../source'
import type { BookingState } from './types'

export const booking = model<BookingState>({
  week: query<WeekCounts | null>({ initialData: null, queryFn: () => bookingApi.week() }),
  member: query<MemberView | null>({
    initialData: null,
    queryFn: async () => {
      const key = currentKey()
      return key ? bookingApi.open(key) : null
    },
  }),
  busy: false,
})
