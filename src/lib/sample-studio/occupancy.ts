import { closureOn, daysBetween, minutesUntil, weekday, type Closure, type Day, type Now, type SessionCount, type WeekClass } from '@/lib/booking'

/**
 * 견본 예약 현황. 정해 둔 날짜가 아니라 날짜로 계산한 무늬라서 언제 열어도 남은 수업과 다 찬 수업이 섞여 있고,
 * 같은 회차는 내일 다시 봐도 같은 모습이다.
 */
const MONDAY = '2024-01-01'

/** 0 이상 1 미만. 같은 값을 넣으면 늘 같다. */
function pattern(...seeds: number[]): number {
  let hash = 2166136261
  for (const seed of seeds) hash = Math.imul(hash ^ (seed + 0x9e37), 16777619)
  hash = Math.imul(hash ^ (hash >>> 15), 2246822507)
  return ((hash ^ (hash >>> 13)) >>> 0) / 4294967296
}

/** 그날 다 차는 수업의 차례. 하루에 하나는 다 차고, 나머지는 한 자리 넘게 남는다. */
export function sampleCounts(classes: WeekClass[], closures: Closure[], days: Day[], now: Now): SessionCount[] {
  return days.flatMap((day) => {
    if (closureOn(closures, day) !== null) return []
    const today = classes.filter((item) => item.weekday === weekday(day)).sort((a, b) => a.start - b.start || a.id.localeCompare(b.id))
    const number = daysBetween(MONDAY, day)
    // 오늘은 아직 남은 수업 가운데에서 고르지 않는다. 시간이 지나도 같은 회차가 찬 것으로 보여야 한다.
    const full = Math.floor(pattern(number, 7) * today.length)
    return today.map((item, index) => {
      const filled = index === full || (item.capacity === 1 && pattern(number, item.start) < 0.5)
      const taken = filled ? item.capacity : Math.floor(pattern(number, item.start, index) * item.capacity)
      const waiting = filled && item.capacity > 1 && minutesUntil(now, day, item.start) > 0 ? Math.floor(pattern(item.start, number) * 3) : 0
      return { classId: item.id, day, taken, waiting, closed: null }
    })
  })
}
