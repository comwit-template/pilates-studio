import { describe, expect, it } from 'vitest'
import {
  addDays, addMonths, cancelUntil, clockLabel, closureOn, formatPhone, isDay, kstNow, kstToday, minuteOf, minutesUntil, momentOf, monthDays, newCode, noPassReason, openDays, passEnd,
  passProblem, readCode, returnsUse, sessionProblem, sessionsOn, usablePasses, type BookingRule, type Closure, type PassUse, type SessionCount, type WeekClass,
} from '@/lib/booking'

const at = minuteOf
const rule: BookingRule = { days: 14, close: 30, cancel: 12, waiting: 2 }
/** 2026-12-28 은 월요일 */
const now = { day: '2026-12-28', minute: at('09:00') }
const klass = (id: string, weekday: number, start: string, capacity = 3): WeekClass => ({ id, weekday, start: at(start), capacity, lessonId: 'l', teacherId: 't' })
const classes = [klass('eve', 1, '19:00'), klass('morning', 1, '10:00'), klass('tue', 2, '07:00')]
const on = (day: string, counts: Partial<SessionCount>[] = [], closures: Closure[] = [], when = now) =>
  sessionsOn({ classes, closures, rule }, counts.map((count) => ({ classId: 'eve', day, taken: 0, waiting: 0, closed: null, ...count })), when, day)

describe('한국 날짜와 시각', () => {
  it('보는 곳의 시간대와 상관없이 한국 시각을 쓴다', () => {
    expect(kstToday(new Date('2026-12-24T14:59:59Z'))).toBe('2026-12-24')
    expect(kstNow(new Date('2026-12-24T15:00:00Z'))).toEqual({ day: '2026-12-25', minute: 0 })
  })
  it('해와 윤년을 넘겨 더하고, 없는 날짜를 가려낸다', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect([isDay('2028-02-29'), isDay('2027-02-29'), isDay('2026-1-1')]).toEqual([true, false, false])
    expect(addMonths('2026-11', 3)).toBe('2027-02')
    expect(monthDays('2027-02')).toHaveLength(28)
    expect(momentOf('2026-12-31', at('23:50') + 20)).toBe('2027-01-01T00:10')
    expect([at('00:00'), at('12:00'), at('20:30')].map(clockLabel)).toEqual(['오전 0:00', '오후 12:00', '오후 8:30'])
  })
})

describe('하루에 열리는 회차', () => {
  it('그 요일의 수업만 시각 순서로 주고, 남은 자리를 센다', () => {
    expect(on('2027-01-04', [{ taken: 2, waiting: 1 }]).map(({ id, left, waiting, state }) => [id, left, waiting, state])).toEqual([['morning', 3, 0, 'open'], ['eve', 1, 1, 'open']])
    expect(on('2026-12-30')).toEqual([])
  })
  it('다 차면 만석, 정원을 줄여 넘치면 0자리다', () => {
    expect(on('2027-01-04', [{ taken: 3 }])[1]).toMatchObject({ left: 0, state: 'full' })
    expect(on('2027-01-04', [{ taken: 5 }])[1]).toMatchObject({ left: 0, state: 'full' })
  })
  it('시작 30분 전부터는 받지 않는다', () => {
    const state = (time: string) => on(now.day, [], [], { day: now.day, minute: at(time) })[0].state
    expect([state('09:30'), state('09:31'), state('12:00')]).toEqual(['open', 'over', 'over'])
  })
  it('휴강과 쉬는 날은 까닭과 함께 닫힌다. 쉬는 날이 먼저다', () => {
    expect(on('2027-01-04', [{ closed: '강사 교육' }])[1]).toMatchObject({ state: 'closed', note: '강사 교육' })
    expect(on('2027-01-04', [{ closed: '강사 교육' }], [{ day: '01-04', name: '공사' }]).map(({ note }) => note)).toEqual(['공사', '공사'])
    expect([closureOn([{ day: '12-25', name: '성탄절' }], '2030-12-25'), closureOn([{ day: '2027-02-08', name: '설' }], '2028-02-08')]).toEqual(['성탄절', null])
  })
  it('예약할 수 없는 까닭을 말한다', () => {
    const [morning, eve] = on('2027-01-04', [{ taken: 3, waiting: 2 }])
    expect(sessionProblem(morning, rule, now, false)).toBeNull()
    expect(sessionProblem(morning, rule, now, true)).toContain('자리가 남아')
    expect(sessionProblem(eve, rule, now, false)).toContain('다 찼어요')
    expect(sessionProblem(eve, rule, now, true)).toContain('대기 인원도 마감')
    expect(sessionProblem({ ...eve, waiting: 1 }, rule, now, true)).toBeNull()
    expect(sessionProblem({ ...eve, waiting: 0 }, { ...rule, waiting: 0 }, now, true)).toContain('받지 않습니다')
    expect(sessionProblem(undefined, rule, now, false)).toContain('없는 수업')
    expect(sessionProblem({ ...morning, day: '2027-01-11' }, rule, now, false)).toContain('아직')
    expect(sessionProblem({ ...morning, day: '2026-12-27' }, rule, now, false)).toContain('지난 수업')
    expect(openDays(now, rule).at(-1)).toBe('2027-01-10')
  })
})

describe('취소 기한', () => {
  it('12시간 전 그 분까지 돌려받고, 1분이 지나면 돌려받지 못한다', () => {
    const until = (minute: string) => returnsUse({ day: '2026-12-28', minute: at(minute) }, '2026-12-29', at('07:00'), rule)
    expect([until('19:00'), until('19:01')]).toEqual([true, false])
    expect(minutesUntil(now, '2026-12-29', at('07:00'))).toBe(22 * 60)
  })
  it('기한이 전날이나 전해로 넘어가도 맞게 적는다', () => {
    expect(cancelUntil('2026-12-29', at('07:00'), rule)).toBe('12월 28일 오후 7:00')
    expect(cancelUntil('2027-01-01', at('10:00'), rule)).toBe('12월 31일 오후 10:00')
    expect(cancelUntil('2026-12-29', at('19:00'), rule)).toBe('12월 29일 오전 7:00')
    expect(cancelUntil('2026-12-29', at('19:00'), { ...rule, cancel: 48 })).toBe('12월 27일 오후 7:00')
  })
})

describe('횟수권', () => {
  const pass = (change: Partial<PassUse> = {}): PassUse => ({ kind: 'group', status: 'active', count: 10, used: 3, startsOn: '2026-12-01', endsOn: '2027-01-10', ...change })
  it('기한의 첫날과 마지막 날까지 쓰고, 다른 종류에는 쓰지 못한다', () => {
    expect([passProblem(pass(), 'group', '2026-12-01'), passProblem(pass(), 'group', '2027-01-10')]).toEqual([null, null])
    expect(passProblem(pass(), 'group', '2027-01-11')).toContain('기한 밖')
    expect(passProblem(pass(), 'private', '2027-01-10')).toContain('사용할 수 없는')
    expect(passProblem(pass({ used: 10 }), 'group', '2027-01-10')).toContain('남은 횟수')
    expect(passProblem(pass({ status: 'requested', startsOn: null, endsOn: null }), 'group', '2027-01-10')).toContain('결제를 확인')
    expect(passProblem(pass({ status: 'stopped' }), 'group', '2027-01-10')).toContain('이용 중지')
    expect(passEnd('2026-12-28', 30)).toBe('2027-01-26')
  })
  it('기한이 가까운 것부터 쓰고, 쓸 것이 없으면 까닭을 말한다', () => {
    const [late, soon] = [pass({ endsOn: '2027-03-01' }), pass({ endsOn: '2027-01-05' })]
    expect(usablePasses([late, soon, pass({ used: 10 })], 'group', '2027-01-04')).toEqual([soon, late])
    expect(usablePasses([late, soon], 'group', '2027-01-06')).toEqual([late])
    expect(noPassReason([], 'group', now.day)).toContain('횟수권이 없어요')
    expect(noPassReason([pass({ used: 10 })], 'group', now.day)).toContain('남은 횟수')
  })
  it('번호와 전화번호를 같은 모양으로 맞춘다', () => {
    expect(['01012345678', '0212345678', '0101', '010-1234-56789'].map(formatPhone)).toEqual(['010-1234-5678', '02-1234-5678', '010-1', '010-1234-5678'])
    const code = newCode()
    expect(code).toMatch(/^[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/)
    expect(readCode(` ${code.toLowerCase().replace('-', ' ')} `)).toBe(code)
  })
})
