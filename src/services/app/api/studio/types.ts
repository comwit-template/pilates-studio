import type { StudioView } from '@/lib/studio'

export interface StudioAPI {
  /** 센터 정보, 강사, 주간 시간표. 모든 손님 화면이 함께 쓴다. */
  find: () => Promise<StudioView>
}
