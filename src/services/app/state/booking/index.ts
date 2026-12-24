'use client'

export * from './types'

import { create } from '@comwit/state'
import { memberActions } from './actions/member'
import { seatActions } from './actions/seat'
import { booking } from './model'
import type { BookingActions, BookingState } from './types'

export const useBooking = create<BookingState, BookingActions>(booking, { actions: [seatActions, memberActions] })
