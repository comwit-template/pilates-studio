'use client'

import { useBooking } from '@/services/app/state/booking'

/** 회차별 남은 자리와 내 예약. 지금 시각과 이 기기의 번호가 필요해 브라우저에서 읽으므로 처음에는 null 이다. */
export function useWeek() {
  const booking = useBooking((state) => ({ week: state.week.load(), member: state.member.load(), busy: state.busy, actions: state.actions }))
  const { data, isError, error } = booking.week
  return {
    week: data,
    failed: isError ? (error ?? '시간표를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.') : null,
    member: booking.member.data,
    memberReady: booking.member.isSuccess || booking.member.isError,
    busy: booking.busy,
    actions: booking.actions,
  }
}
