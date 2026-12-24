import { addDays, closureOn, kstNow, minutesUntil, passEnd, sessionsOn, type Day, type WeekClass } from '../../../src/lib/booking'
import { sampleCounts, sampleData } from '../../../src/lib/sample-studio'
import type { AdminDay, RosterItem } from '../../../src/services/admin/api/booking'
import type { AdminMember, AdminPass, AdminPassRequest } from '../../../src/services/admin/api/member'
import type { AdminTeacher } from '../../../src/services/admin/api/teacher'

const NAMES = ['김서윤', '이도현', '박하린', '최은재', '정우진', '오지안', '윤가온', '강다온', '임세아', '조하율', '문채원', '배리안', '신유나', '홍다인', '권도윤', '남지호']
const NOTES = ['', '', '왼쪽 무릎 조심', '', '', '아침 수업만', '', '']

/** 견본 예약 현황에 이름을 붙인 관리자 자료. 남은 자리는 손님 화면과 같다. */
function make() {
  const now = kstNow()
  const studio = structuredClone(sampleData.studio)
  const teachers: AdminTeacher[] = sampleData.teachers.map(({ slug, ...teacher }) => ({ ...structuredClone(teacher), id: slug }))
  const classes: WeekClass[] = sampleData.classes.map(({ slug, ...item }) => ({ ...item, id: slug }))
  const pass = (index: number, id: string): AdminPass => {
    const product = studio.products[1 + (index % (studio.products.length - 1))]
    const startsOn = addDays(now.day, -(index * 3 + 2))
    return { id, code: `LN${20 + index}-K7M${2 + (index % 8)}`, kind: product.kind, name: product.name, price: product.price, count: product.count, days: product.days, used: (index * 3 + 1) % product.count, status: 'active', startsOn, endsOn: passEnd(startsOn, product.days), note: '' }
  }
  const members: AdminMember[] = NAMES.map((name, index) => ({ id: `m${index}`, name, phone: '010-0000-0000', note: NOTES[index % NOTES.length], passes: [pass(index, `p${index}`)] }))
  const requests: AdminPassRequest[] = [{ ...pass(1, 'request'), used: 0, status: 'requested', startsOn: null, endsOn: null, memberId: 'new', memberName: '유하경', phone: '010-0000-0000', createdLabel: `${now.day.replaceAll('-', '. ')}. 08:12` }]
  return { now, studio, teachers, classes, members, requests, days: new Map<Day, RosterItem[]>(), closed: new Map<string, string>() }
}

/** 이야기마다 새로 만드는 관리자 자료. 화면에서 고치면 여기 남는다. */
export let data = make()
export const resetData = () => {
  data = make()
}

const lessonOf = (item: WeekClass) => data.studio.lessons.find(({ id }) => id === item.lessonId)
const teacherOf = (item: WeekClass) => data.teachers.find(({ id }) => id === item.teacherId)?.name ?? ''

/** 그날 출석부. 처음 볼 때 견본 현황만큼 이름을 채운다. */
export function rosterOn(day: Day): RosterItem[] {
  const kept = data.days.get(day)
  if (kept) return kept
  const counts = sampleCounts(data.classes, data.studio.hours.closures, [day], data.now)
  const list = counts.flatMap(({ classId, taken, waiting }, order) => {
    const item = data.classes.find(({ id }) => id === classId)!
    const passed = minutesUntil(data.now, day, item.start) < 0
    return Array.from({ length: taken + waiting }, (_, index): RosterItem => {
      const who = data.members[(order * 5 + index + Number(day.slice(8))) % data.members.length]
      const wait = index >= taken
      return {
        id: `${classId}${day}${index}`, classId, day, start: item.start, minutes: lessonOf(item)?.minutes ?? 50, lesson: lessonOf(item)?.name ?? '', teacher: teacherOf(item),
        status: wait ? 'waiting' : passed ? (index === 3 ? 'missed' : 'attended') : 'booked', passId: who.passes[0].id, returned: false, promoted: false, place: wait ? index - taken + 1 : null,
        memberId: who.id, memberName: who.name, phone: who.phone, memberNote: who.note,
      }
    })
  })
  data.days.set(day, list)
  return list
}

export function dayOf(day: Day): AdminDay {
  const roster = rosterOn(day)
  const counts = data.classes.map(({ id }) => {
    const mine = roster.filter(({ classId }) => classId === id)
    return { classId: id, day, taken: mine.filter(({ status }) => status !== 'waiting' && status !== 'cancelled').length, waiting: mine.filter(({ status }) => status === 'waiting').length, closed: data.closed.get(`${id}@${day}`) ?? null }
  })
  const { closures } = data.studio.hours
  const sessions = sessionsOn({ classes: data.classes, closures, rule: data.studio.booking }, counts, data.now, day)
  return { now: data.now, day, rest: closureOn(closures, day), sessions: sessions.map((item) => ({ ...item, lesson: lessonOf(item)?.name ?? '', teacher: teacherOf(item), roster: roster.filter(({ classId }) => classId === item.id) })) }
}
