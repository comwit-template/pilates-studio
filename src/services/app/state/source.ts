import { readMemberKey } from '@/lib/member-key'
import { SAMPLE_KEY, sampleBooking, sampleStudioApi } from '@/lib/sample-studio'
import { sampleSite } from '@/lib/site-mode'
import { booking } from '@/services/app/api/booking'
import { studio } from '@/services/app/api/studio'

/**
 * 견본과 실제가 갈리는 유일한 곳. 상태 모델, 메타데이터, 사이트맵이 모두 여기서 가져온다.
 * `api/*\/index.ts` 는 빌드가 통째로 바꿔 쓰므로 그쪽에 조건을 넣지 않는다.
 */
export const studioApi = sampleSite ? sampleStudioApi : studio
export const bookingApi = sampleSite ? sampleBooking : booking
/** 견본에는 횟수권 한 장이 들어 있어 번호를 묻지 않는다. */
export const currentKey = () => (sampleSite ? SAMPLE_KEY : readMemberKey())
