import { addDays, type Day } from './day'

/** requested 는 아직 돈을 받지 않은 신청, active 는 쓸 수 있는 횟수권, stopped 는 센터가 멈춘 것 */
export type PassStatus = 'requested' | 'active' | 'stopped'
/** 횟수권의 남은 횟수와 기한. kind 는 수업의 kind 와 같아야 쓸 수 있다. */
export type PassUse = { kind: string; status: PassStatus; count: number; used: number; startsOn: Day | null; endsOn: Day | null }

export const passLeft = ({ count, used }: Pick<PassUse, 'count' | 'used'>): number => Math.max(0, count - used)

/** 그날 수업에 이 횟수권을 쓸 수 없으면 까닭을, 있으면 null 을 준다. */
export function passProblem(pass: PassUse, kind: string, day: Day): string | null {
  if (pass.status === 'requested') return '센터에서 결제를 확인한 뒤 이용할 수 있습니다.'
  if (pass.status === 'stopped') return '이용 중지 상태인 횟수권입니다.'
  if (pass.kind !== kind) return '이 수업에 사용할 수 없는 횟수권입니다.'
  if (!passLeft(pass)) return '남은 횟수가 없어요.'
  if (!pass.startsOn || !pass.endsOn || day < pass.startsOn || day > pass.endsOn) return '수업일이 횟수권 이용 기한 밖입니다.'
  return null
}

/** 쓸 수 있는 횟수권을 기한이 가까운 것부터 준다. 먼저 끝나는 횟수권을 먼저 쓴다. */
export const usablePasses = <T extends PassUse>(passes: T[], kind: string, day: Day): T[] =>
  passes.filter((pass) => passProblem(pass, kind, day) === null).sort((a, b) => a.endsOn!.localeCompare(b.endsOn!))

/** 고를 횟수권이 없을 때 보여 줄 까닭. 가장 가까웠던 이유 하나만 말한다. */
export function noPassReason(passes: PassUse[], kind: string, day: Day): string {
  const same = passes.filter((pass) => pass.kind === kind)
  if (!same.length) return '이 수업에 쓸 횟수권이 없어요.'
  const reasons = same.map((pass) => passProblem(pass, kind, day)).filter((reason) => reason !== null)
  return reasons.find((reason) => reason.includes('기한')) ?? reasons[0] ?? '이 수업에 쓸 횟수권이 없어요.'
}

/** 오늘 시작하는 횟수권의 마지막 날. 30일이면 오늘을 넣어 서른 날. */
export const passEnd = (startsOn: Day, days: number): Day => addDays(startsOn, days - 1)
