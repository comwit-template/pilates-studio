import type { ImageAsset } from '@/lib/image'
import type { ClassInput, Lesson, Product, Studio, TeacherInput } from '@/lib/studio'

/** 견본 사진. 만든 방법은 docs/images.md 에 있다. */
const photo = (name: string, width: number, height: number): ImageAsset => ({ url: `/studio/${name}.webp`, width, height, thumb: `/studio/${name}-s.webp` })
const wide = (name: string) => photo(name, 1536, 1024)
const tall = (name: string) => photo(name, 1024, 1536)
const card = (name: string) => photo(name, 1024, 1280)
const at = (hour: number, minute = 0) => hour * 60 + minute

const lessons: Lesson[] = [
  {
    id: 'basic', name: '리포머 베이직', kind: 'group', minutes: 50, level: '입문', image: wide('basic'),
    summary: '리포머에 누워 발로 바를 미는 동작부터 배웁니다.',
    detail: '강사가 동작에 맞춰 스프링 강도를 조절합니다. 바를 밀고 돌아오는 속도를 익힌 뒤 스트랩으로 팔과 다리를 움직입니다.',
    steps: ['누워서 호흡과 골반 위치 확인하기', '발로 바 밀기', '스트랩 잡고 팔과 다리 움직이기', '일어나 옆구리 늘이기'],
  },
  {
    id: 'flow', name: '리포머 플로우', kind: 'group', minutes: 50, level: '베이직 수강자', image: wide('flow'),
    summary: '리포머 위에서 자세를 바꾸며 동작을 이어 갑니다.',
    detail: '무릎을 댄 자세에서 서서 균형을 잡는 동작으로 넘어갑니다. 강사가 다음 동작을 한 박자 먼저 안내합니다.',
    steps: ['누워서 몸 데우기', '무릎 대고 균형 잡기', '서서 다리 뻗기', '엎드려 등 펴기'],
  },
  {
    id: 'mat', name: '매트', kind: 'group', minutes: 50, level: '입문', image: wide('mat'),
    summary: '기구 없이 집에서도 따라 할 수 있는 동작을 배웁니다.',
    detail: '매트에 앉아 등을 천천히 굽힌 뒤, 바로 눕거나 옆으로 누워 다리를 들고 내립니다.',
    steps: ['앉아서 척추 하나씩 굴리기', '누워서 복부에 힘을 주고 다리 들기', '옆으로 누워 다리 들기', '엎드려 마무리'],
  },
  {
    id: 'chair', name: '체어', kind: 'group', minutes: 50, level: '베이직 수강자', image: wide('chair'),
    summary: '한 발로 페달을 누르며 균형을 잡습니다.',
    detail: '앉아서 페달의 저항을 먼저 익힙니다. 서서 한쪽 다리로 체중을 지탱하는 동작이 많습니다.',
    steps: ['앉아서 페달 밟기', '서서 한 발로 누르기', '손으로 페달 누르며 엎드리기', '의자에 기대 쉬기'],
  },
  {
    id: 'barrel', name: '바렐', kind: 'group', minutes: 50, level: '입문', image: wide('barrel'),
    summary: '바렐에 기대 옆구리와 다리 뒤쪽을 늘립니다.',
    detail: '사다리에 발을 걸고 바렐의 둥근 면에 옆구리를 댑니다. 호흡에 맞춰 몸을 옆으로 기울인 뒤 등을 천천히 폅니다.',
    steps: ['다리 뒤쪽 늘이기', '옆으로 기대 숨 쉬기', '뒤로 천천히 젖히기', '서서 정리하기'],
  },
  {
    id: 'private', name: '개인 레슨', kind: 'private', minutes: 50, level: '누구나', image: wide('private'),
    summary: '강사와 일대일로 50분간 운동합니다.',
    detail: '첫 수업에서 운동 목표와 움직임을 함께 살핍니다. 그날의 몸 상태에 맞춰 기구를 고르고 집에서 연습할 동작을 하나 정합니다.',
    steps: ['움직임 살피기', '그날 할 동작 정하기', '기구 골라 움직이기', '집에서 연습할 동작 고르기'],
  },
]

const products: Product[] = [
  { id: 'first', name: '처음 한 번', kind: 'group', count: 1, days: 14, price: 35000, text: '그룹 수업 1회' },
  { id: 'group10', name: '그룹 10회', kind: 'group', count: 10, days: 60, price: 300000, text: '' },
  { id: 'group20', name: '그룹 20회', kind: 'group', count: 20, days: 90, price: 560000, text: '' },
  { id: 'group30', name: '그룹 30회', kind: 'group', count: 30, days: 120, price: 780000, text: '' },
  { id: 'private10', name: '개인 10회', kind: 'private', count: 10, days: 90, price: 800000, text: '' },
]

export const studio: Studio = {
  name: 'LONGLINE',
  koreanName: '롱라인 필라테스',
  hero: { title: '손끝에서 발끝까지\n한 줄로', text: '기구·매트 그룹 수업과 일대일 레슨', image: photo('hero', 2172, 724), mobileImage: tall('hero-m') },
  lessons,
  products,
  policies: [
    { title: '이용 기간', text: '수업일이 횟수권 이용 기간 안에 있어야 예약할 수 있습니다. 같은 종류의 횟수권이 여러 장이면 만료일이 빠른 순서로 사용합니다.' },
    { title: '취소', text: '수업 시작 12시간 전까지 취소하면 1회를 돌려드립니다. 이후에는 취소해도 횟수를 돌려드리지 않습니다. 센터가 휴강하면 1회를 돌려드립니다.' },
    { title: '대기', text: '대기 중에는 횟수를 차감하지 않습니다. 취소 기한 안에 빈자리가 나면 대기 순서대로 예약을 확정하고 1회를 차감합니다.' },
    { title: '환불과 양도', text: '환불 금액과 양도 조건, 이용 기간 연장은 센터에 문의해 주세요.' },
  ],
  space: {
    title: '위치와 운영 시간',
    image: wide('room'),
    scenes: [
      { name: '매트 룸', text: '옆 사람과 팔이 닿지 않도록 매트 사이에 간격을 둡니다.', image: wide('mats') },
      { name: '스프링', text: '수업 전 강사가 스프링 다섯 개를 확인하고 동작에 맞게 강도를 조절합니다.', image: card('spring') },
      { name: '스트랩', text: '손과 발에 거는 스트랩은 사용 후 매번 닦아 보관합니다.', image: card('strap') },
    ],
  },
  hours: {
    week: [
      { open: true, opensAt: at(9, 30), closesAt: at(13) },
      ...Array.from({ length: 5 }, () => ({ open: true, opensAt: at(6, 40), closesAt: at(22) })),
      { open: true, opensAt: at(9, 30), closesAt: at(14) },
    ],
    closures: [
      { day: '01-01', name: '새해 첫날' },
      { day: '12-25', name: '성탄절' },
    ],
  },
  booking: { days: 14, close: 30, cancel: 12, waiting: 3 },
  guides: [
    { title: '양말', text: '미끄럼 방지 양말을 준비해 주세요. 없으면 센터에서 빌려드립니다.' },
    { title: '운동복', text: '팔다리를 뻗기 편한 옷이 좋습니다. 지퍼나 단추는 기구에 걸릴 수 있습니다.' },
    { title: '입실 시간', text: '수업 10분 전에 오시면 몸에 맞게 기구를 조절할 수 있습니다. 안전을 위해 시작 10분 후부터는 입실할 수 없습니다.' },
    { title: '몸 상태', text: '임신 중이거나 아픈 곳이 있다면 수업 전에 강사에게 알려 주세요. 치료가 필요하다면 먼저 진료를 받으세요.' },
  ],
  location: {
    address: '○○시 ○○구 긴선길 18, 3층',
    map: wide('map'),
    mapUrl: '',
    x: 62,
    y: 53,
    image: wide('door'),
    guides: [
      { title: '지하철', text: '○○역 2번 출구에서 개천을 따라 도보 약 6분 거리입니다.' },
      { title: '주차', text: '건물 뒤에 4대까지 주차할 수 있습니다. 길 건너편에도 공영 주차장이 있습니다.' },
    ],
  },
  contact: { phone: '010-0000-0000', email: '', owner: '', businessNumber: '' },
}

export const teachers: (TeacherInput & { slug: string })[] = [
  { slug: 'han', name: '한지우', role: '원장', line: '리포머 베이직 · 개인 레슨', intro: '리포머가 처음이라면 발을 올리는 위치와 스프링 강도부터 함께 확인합니다.', photo: null, career: [], active: true },
  { slug: 'yoon', name: '윤태오', role: '강사', line: '리포머 플로우 · 체어', intro: '리포머에서 동작을 이어 가는 순서와 체어 위에서 균형을 잡는 방법을 안내합니다.', photo: null, career: [], active: true },
  { slug: 'seo', name: '서이안', role: '강사', line: '매트 · 리포머 베이직', intro: '아침 7시에는 월·수·금에 리포머 베이직, 화·목에 매트 수업을 진행합니다.', photo: null, career: [], active: true },
  { slug: 'moon', name: '문정원', role: '강사', line: '바렐 · 개인 레슨', intro: '바렐 수업에서는 사다리에 발을 거는 위치부터 등과 옆구리를 늘리는 순서까지 안내합니다.', photo: null, career: [], active: true },
]

/** 한 줄이 [요일들, 시각, 수업, 강사, 정원] 이다. 요일은 일요일이 0. */
const TIMETABLE: [weekdays: number[], start: number, lessonId: string, teacher: string, capacity: number][] = [
  [[1, 3, 5], at(7), 'basic', 'seo', 6],
  [[2, 4], at(7), 'mat', 'seo', 8],
  [[1, 3], at(10), 'basic', 'han', 6],
  [[2, 4], at(10), 'barrel', 'moon', 4],
  [[5], at(10), 'mat', 'seo', 8],
  [[1, 3], at(11), 'private', 'moon', 1],
  [[2, 4], at(11), 'private', 'han', 1],
  [[1, 4], at(12, 10), 'mat', 'seo', 8],
  [[2, 5], at(12, 10), 'basic', 'han', 6],
  [[1, 3], at(18, 30), 'flow', 'yoon', 6],
  [[2, 4], at(18, 30), 'basic', 'han', 6],
  [[5], at(18, 30), 'barrel', 'moon', 4],
  [[1, 3], at(19, 30), 'basic', 'han', 6],
  [[2, 4], at(19, 30), 'chair', 'yoon', 4],
  [[5], at(19, 30), 'flow', 'yoon', 6],
  [[1, 3], at(20, 30), 'chair', 'yoon', 4],
  [[2, 4], at(20, 30), 'flow', 'yoon', 6],
  [[6], at(10), 'basic', 'han', 6],
  [[6], at(11), 'flow', 'yoon', 6],
  [[6], at(12), 'mat', 'seo', 8],
  [[0], at(10), 'barrel', 'moon', 4],
  [[0], at(11), 'mat', 'seo', 8],
]

/** 시간표. slug 는 견본에서 id 로도 쓴다. */
export const classes: (ClassInput & { slug: string })[] = TIMETABLE.flatMap(([weekdays, start, lessonId, teacherId, capacity]) =>
  weekdays.map((weekday) => ({ slug: `${weekday}-${start}-${lessonId}`, weekday, start, lessonId, teacherId, capacity })),
)
