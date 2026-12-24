import { sampleData } from '@/lib/sample-studio'

/** 예약 규칙 테스트가 쓰는 센터. 견본을 우리 센터로 바꿔도 규칙 테스트는 그대로 돈다. */
const at = (hour: number) => hour * 60
const teacher = (slug: string, name: string) => ({ ...sampleData.teachers[0], slug, name, active: true })
const lesson = (id: string, kind: 'group' | 'private') => ({ ...sampleData.studio.lessons[0], id, name: id, kind, minutes: 50 })
const daily = (start: number, lessonId: string, teacherId: string, capacity: number) =>
  Array.from({ length: 7 }, (_, weekday) => ({ slug: `${lessonId}-${weekday}`, weekday, start, lessonId, teacherId, capacity }))

/** 날마다 10시 그룹(정원 3), 10시 다른 그룹(정원 3), 19시 저녁(정원 2), 20시 개인(정원 1) */
export const studioFixture: typeof sampleData = {
  studio: {
    ...sampleData.studio,
    lessons: [lesson('아침', 'group'), lesson('옆방', 'group'), lesson('저녁', 'group'), lesson('일대일', 'private')],
    products: [
      { id: 'two', name: '그룹 2회', kind: 'group', count: 2, days: 30, price: 20000, text: '' },
      { id: 'ten', name: '그룹 10회', kind: 'group', count: 10, days: 60, price: 90000, text: '' },
      { id: 'solo', name: '개인 5회', kind: 'private', count: 5, days: 60, price: 90000, text: '' },
    ],
    hours: { ...sampleData.studio.hours, closures: [] },
    booking: { days: 14, close: 30, cancel: 12, waiting: 2 },
  },
  teachers: [teacher('ga', '가강사'), teacher('na', '나강사')],
  classes: [...daily(at(10), '아침', 'ga', 3), ...daily(at(10), '옆방', 'na', 3), ...daily(at(19), '저녁', 'ga', 2), ...daily(at(20), '일대일', 'na', 1)],
}
