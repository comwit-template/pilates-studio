import type { Studio } from '@/lib/studio'

export interface AdminStudioAPI {
  find: () => Promise<Studio>
  /** 예약이 남은 날을 쉬는 날로 바꾸거나, 시간표에 있는 수업 종류를 지우면 거절한다. */
  save: (studio: Studio) => Promise<void>
}
