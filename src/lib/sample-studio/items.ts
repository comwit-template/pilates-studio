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
    id: 'basic', name: '리포머 베이직', kind: 'group', minutes: 50, level: '처음이어도 좋아요', image: wide('basic'),
    summary: '누워서 시작해 기구와 친해져요.',
    detail: '발로 바를 밀고 당기며 스프링의 무게를 익혀요. 동작마다 강사가 스프링을 하나씩 맞춰 드려요.',
    steps: ['누워서 숨과 골반 자리 찾기', '발로 바 밀기', '스트랩 잡고 팔과 다리 움직이기', '일어나 옆구리 늘이기'],
  },
  {
    id: 'flow', name: '리포머 플로우', kind: 'group', minutes: 50, level: '베이직을 들은 분', image: wide('flow'),
    summary: '쉬지 않고 이어 가며 움직임을 길게 써요.',
    detail: '무릎을 대고, 서고, 엎드리며 자세를 바꿔 이어 가요. 순서를 외울 필요는 없고 강사가 한 박자 먼저 말해 드려요.',
    steps: ['누워서 몸 데우기', '무릎 대고 균형 잡기', '서서 다리 길게 쓰기', '엎드려 등 펴기'],
  },
  {
    id: 'mat', name: '매트', kind: 'group', minutes: 50, level: '처음이어도 좋아요', image: wide('mat'),
    summary: '기구 없이 매트 한 장에서 움직여요.',
    detail: '스프링의 도움 없이 내 무게만 써요. 집에서 이어 하고 싶은 분이 많이 들어요.',
    steps: ['앉아서 척추 하나씩 굴리기', '누워서 배와 다리 쓰기', '옆으로 누워 다리 들기', '엎드려 마무리'],
  },
  {
    id: 'chair', name: '체어', kind: 'group', minutes: 50, level: '베이직을 들은 분', image: wide('chair'),
    summary: '작은 의자 하나로 서서 균형을 잡아요.',
    detail: '페달을 밟고 버티는 동작이 많아요. 서서 하는 시간이 길어 발과 다리를 많이 써요.',
    steps: ['앉아서 페달 밟기', '서서 한 발로 누르기', '손으로 페달 누르며 엎드리기', '의자에 기대 쉬기'],
  },
  {
    id: 'barrel', name: '바렐', kind: 'group', minutes: 50, level: '처음이어도 좋아요', image: wide('barrel'),
    summary: '둥근 기구에 기대 옆과 뒤로 길게 늘여요.',
    detail: '사다리에 발을 걸고 둥근 면에 몸을 맡겨요. 앉아 있는 시간이 긴 날 저녁에 자주 찾으세요.',
    steps: ['다리 뒤쪽 늘이기', '옆으로 기대 숨 쉬기', '뒤로 천천히 젖히기', '서서 정리하기'],
  },
  {
    id: 'private', name: '개인 레슨', kind: 'private', minutes: 50, level: '누구나', image: wide('private'),
    summary: '한 분과 한 강사가 한 시간을 써요.',
    detail: '첫날에 움직임과 원하는 것을 함께 정하고, 그날 몸에 맞춰 기구를 골라요. 여럿이 하는 수업이 어려운 분께 권해요.',
    steps: ['움직임 살피기', '그날 할 동작 정하기', '기구 골라 움직이기', '집에서 할 것 하나 고르기'],
  },
]

const products: Product[] = [
  { id: 'first', name: '처음 한 번', kind: 'group', count: 1, days: 14, price: 35000, text: '어떤 곳인지 먼저 보고 싶을 때' },
  { id: 'group10', name: '그룹 10회', kind: 'group', count: 10, days: 60, price: 300000, text: '한 주에 한 번씩' },
  { id: 'group20', name: '그룹 20회', kind: 'group', count: 20, days: 90, price: 560000, text: '한 주에 두 번씩' },
  { id: 'group30', name: '그룹 30회', kind: 'group', count: 30, days: 120, price: 780000, text: '한 주에 세 번까지' },
  { id: 'private10', name: '개인 10회', kind: 'private', count: 10, days: 90, price: 800000, text: '한 분과 한 강사' },
]

export const studio: Studio = {
  name: 'LONGLINE',
  koreanName: '롱라인 필라테스',
  hero: { title: '손끝에서 발끝까지\n한 줄로', text: '', image: photo('hero', 2172, 724), mobileImage: tall('hero-m') },
  lessons,
  products,
  policies: [
    { title: '기한', text: '횟수권마다 쓸 수 있는 날이 정해져 있어요. 기한을 늘려 드리는 기준은 센터가 정해 적는 자리예요.' },
    { title: '취소', text: '수업 12시간 전까지 취소하면 1회가 그대로 돌아와요. 그 뒤에 취소하면 자리만 비고 횟수는 돌아오지 않아요.' },
    { title: '대기', text: '다 찬 수업에는 대기를 걸 수 있어요. 자리가 나면 순서대로 예약으로 바뀌고 그때 1회를 써요. 취소 기한이 지나면 더 바뀌지 않아요.' },
    { title: '환불과 양도', text: '환불 계산 방법과 양도 기준은 센터가 확인해 적는 자리예요.' },
  ],
  space: {
    title: '해가 가장 길게 드는 방',
    image: wide('room'),
    scenes: [
      { name: '매트 룸', text: '여섯 장을 한 줄로 깔아요. 서로 부딪히지 않게 사이를 넉넉히 두었어요.', image: wide('mats') },
      { name: '스프링', text: '다섯 줄을 걸고 빼며 무게를 맞춰요. 수업 전에 강사가 하나씩 확인해요.', image: card('spring') },
      { name: '스트랩', text: '손과 발에 거는 끈이에요. 한 분이 쓰고 나면 닦고 걸어 둬요.', image: card('strap') },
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
    { title: '양말', text: '바닥에 고무가 붙은 양말을 신어요. 없으면 센터에서 빌려 드려요.' },
    { title: '옷', text: '팔다리를 뻗기 편한 옷이면 다 좋아요. 지퍼나 단추가 없는 쪽이 기구에 걸리지 않아요.' },
    { title: '시각', text: '10분 먼저 오시면 기구를 몸에 맞출 수 있어요. 시작하고 10분이 지나면 다치지 않게 들어오실 수 없어요.' },
    { title: '몸 상태', text: '임신 중이거나 아픈 곳이 있으면 수업 전에 강사에게 말해 주세요. 치료가 필요한 때에는 병원이 먼저예요.' },
  ],
  location: {
    address: '○○시 ○○구 긴선길 18, 3층 (견본 주소)',
    map: wide('map'),
    mapUrl: '',
    x: 62,
    y: 53,
    image: wide('door'),
    guides: [
      { title: '지하철', text: '○○역 2번 출구로 나와 개천을 따라 6분쯤 걸으면 모래색 건물이 보여요.' },
      { title: '차', text: '건물 뒤에 네 대까지 세울 수 있어요. 저녁에는 길 건너 공영 주차장이 넉넉해요.' },
    ],
  },
  contact: { phone: '010-0000-0000', email: '', owner: '홍길동', businessNumber: '000-00-00000' },
}

const CAREER = ['지도자 자격을 적는 자리', '가르친 곳을 적는 자리']

export const teachers: (TeacherInput & { slug: string })[] = [
  { slug: 'han', name: '한지우', role: '원장', line: '말은 짧게, 손은 천천히.', intro: '처음 오신 분의 첫 수업을 주로 맡아요. 기구가 낯선 분께는 스프링 하나부터 설명해요.', photo: tall('teacher-han'), career: CAREER, active: true },
  { slug: 'yoon', name: '윤태오', role: '강사', line: '쉬는 숨까지 같이 세요.', intro: '이어지는 동작을 좋아해요. 플로우와 체어를 맡고, 남자 회원의 첫 수업도 자주 봐요.', photo: tall('teacher-yoon'), career: CAREER, active: true },
  { slug: 'seo', name: '서이안', role: '강사', line: '작은 움직임을 오래 봐요.', intro: '매트에서 척추를 하나씩 굴리는 시간을 길게 가져요. 아침 수업을 많이 해요.', photo: tall('teacher-seo'), career: CAREER, active: true },
  { slug: 'moon', name: '문정원', role: '강사', line: '나이에 맞는 속도가 있어요.', intro: '바렐과 개인 레슨을 맡아요. 쉰이 넘어 처음 시작하는 분의 속도에 맞춰요.', photo: tall('teacher-moon'), career: CAREER, active: true },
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
