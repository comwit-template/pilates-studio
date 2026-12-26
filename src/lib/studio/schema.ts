import { z } from 'zod'
import { isDay } from '@/lib/booking/day'
import { formatPhone, isPhone } from '@/lib/booking/phone'

/**
 * 화면, 관리자 입력, DB, 견본이 함께 쓰는 내용의 모양과 입력 한도.
 * 새 칸은 여기에 먼저 더하고 관리자 입력 화면과 견본(`src/lib/sample-studio`)을 함께 고친다.
 */
const text = (max: number, name: string) =>
  z.string().trim().min(1, `${name} 칸을 채워 주세요.`).max(max, `${name} 칸은 ${max}자까지 쓸 수 있어요.`)
const optional = (max: number) => z.string().trim().max(max, `${max}자까지 쓸 수 있어요.`)
const link = z
  .string()
  .trim()
  .max(500)
  .refine((value) => !value || value.startsWith('https://'), 'https:// 로 시작하는 주소를 넣어 주세요.')
const percent = z.number().min(0).max(100)
/** 하루 안의 시각. 0시부터 센 분이고 5분 단위다. */
const minute = z.number().int().min(0).max(1440).multipleOf(5, '시각은 5분 단위로 정해 주세요.')
const amount = (min: number, max: number, name: string, unit: string) =>
  z.number({ error: `${name} 칸을 채워 주세요.` }).int().min(min, `${name}은 ${min}${unit}부터 정할 수 있어요.`).max(max, `${name}은 ${max.toLocaleString('ko-KR')}${unit}까지 정할 수 있어요.`)
const itemId = z.string().min(1).max(40)
const dayText = z.string().refine(isDay, '날짜를 골라 주세요.')

/** 사진 한 장. 자리마다 비율이 정해져 있으므로 새 사진도 견본과 같은 비율로 준비한다. */
export const imageSchema = z.object({
  url: z.string().min(1).max(500),
  width: z.number().int().positive().max(10000),
  height: z.number().int().positive().max(10000),
  thumb: z.string().max(500).optional(),
})
const guides = (max: number) => z.array(z.object({ title: text(30, '제목'), text: text(300, '내용') })).max(max)

/** 그룹 횟수권은 그룹 수업에, 개인 횟수권은 개인 레슨에 쓴다. 수업과 횟수권이 같은 kind 를 써야 짝이 맞는다. */
export const KINDS = { group: '그룹', private: '개인' } as const
const kind = z.enum(['group', 'private'])

/** 수업 종류. 몇 시에 여는지는 시간표(classSchema)가 정한다. */
export const lessonSchema = z.object({
  id: itemId,
  name: text(20, '수업 이름'),
  kind,
  minutes: amount(10, 240, '수업 시간', '분'),
  level: text(20, '난이도'),
  summary: text(60, '한 줄 설명'),
  detail: text(300, '설명'),
  steps: z.array(text(60, '순서')).max(6, '순서는 여섯 줄까지 적을 수 있어요.'),
  /** 가로 3:2. 기구가 길어 휴대폰에서도 가로로 쓴다. */
  image: imageSchema,
})
/** 파는 횟수권. 산 뒤에 여기를 고쳐도 이미 판 횟수권은 바뀌지 않는다. */
export const productSchema = z.object({
  id: itemId,
  name: text(20, '횟수권 이름'),
  kind,
  count: amount(1, 200, '횟수', '회'),
  days: amount(1, 730, '기한', '일'),
  price: amount(0, 100_000_000, '가격', '원'),
  text: optional(60),
})

const weekHour = z
  .object({ open: z.boolean(), opensAt: minute, closesAt: minute })
  .refine((hour) => !hour.open || hour.opensAt < hour.closesAt, '닫는 시각은 여는 시각보다 뒤여야 해요.')

/** 센터 정보와 첫 화면. 한 벌만 있어서 JSON 하나로 저장한다. */
export const studioSchema = z
  .object({
    /** 크게 쓰는 영어 이름. 로고 글자다. */
    name: text(14, '영어 이름'),
    koreanName: text(20, '한글 이름'),
    /** 넓은 화면은 가로 3:1, 휴대폰은 같은 장면을 위에서 찍은 세로 2:3 */
    hero: z.object({ title: text(40, '첫 화면 글'), text: optional(80), image: imageSchema, mobileImage: imageSchema }),
    lessons: z.array(lessonSchema).min(1, '수업을 하나 넘게 적어 주세요.').max(20, '수업은 스무 개까지 넣을 수 있어요.'),
    products: z.array(productSchema).max(20, '횟수권은 스무 개까지 넣을 수 있어요.'),
    /** 횟수권의 기한, 양도, 환불. 센터가 확인해서 채운다. */
    policies: guides(8),
    space: z.object({
      title: text(40, '공간 제목'),
      image: imageSchema,
      scenes: z.array(z.object({ name: text(20, '이름'), text: text(120, '글'), image: imageSchema })).max(10, '열 장까지 넣을 수 있어요.'),
    }),
    hours: z.object({
      week: z.array(weekHour).length(7),
      closures: z
        .array(
          z.object({
            day: z.string().refine((value) => isDay(value) || isDay(`2028-${value}`), '쉬는 날을 12-25 나 2027-02-08 처럼 적어 주세요.'),
            name: text(20, '쉬는 까닭'),
          }),
        )
        .max(80),
    }),
    booking: z.object({
      days: amount(1, 60, '예약 받는 기간', '일'),
      close: amount(0, 1440, '예약 마감', '분'),
      cancel: amount(0, 72, '취소 기한', '시간'),
      waiting: amount(0, 20, '대기 인원', '명'),
    }),
    guides: guides(8),
    location: z.object({ address: text(100, '주소'), map: imageSchema, mapUrl: link, x: percent, y: percent, image: imageSchema, guides: guides(6) }),
    contact: z.object({ phone: text(20, '전화'), email: optional(80), owner: optional(20), businessNumber: optional(20) }),
  })
  .superRefine(({ lessons, products }, context) => {
    for (const [path, list] of [['lessons', lessons], ['products', products]] as const)
      if (new Set(list.map(({ id }) => id)).size !== list.length) context.addIssue({ code: 'custom', path: [path], message: '같은 줄이 두 번 들어 있어요.' })
  })

/** 강사 한 명 */
export const teacherSchema = z.object({
  name: text(20, '이름'),
  role: text(20, '직함'),
  line: text(60, '한 줄 소개'),
  intro: text(300, '소개'),
  /** 세로 2:3 전신. 같은 벽과 바닥 앞에서 찍으면 나란히 놓았을 때 벽이 이어진다. */
  photo: imageSchema.nullable(),
  /** 자격과 경력. 확인한 것만 적는다. */
  career: z.array(text(60, '경력')).max(12, '경력은 열두 줄까지 적을 수 있어요.'),
  active: z.boolean(),
})

/** 시간표 한 줄. 매주 같은 요일, 같은 시각에 열린다. */
export const classSchema = z.object({
  weekday: z.number().int().min(0).max(6),
  start: minute,
  lessonId: itemId,
  teacherId: z.string().min(1).max(60),
  capacity: amount(1, 60, '정원', '명'),
})

export const BOOKING_STATUS = { booked: '예약', waiting: '대기', attended: '출석', missed: '결석', cancelled: '취소' } as const
export const bookingStatus = z.enum(['booked', 'waiting', 'attended', 'missed', 'cancelled'])

export const phoneSchema = z.string().transform(formatPhone).refine(isPhone, '전화번호를 확인해 주세요.')
/** 회원은 가입하지 않는다. 받은 횟수권 번호와 전화번호가 모두 맞으면 본인으로 본다. */
export const memberKeySchema = z.object({ code: z.string().max(20), phone: z.string().max(20) })

export const bookSchema = z.object({
  key: memberKeySchema,
  classId: z.string().min(1).max(60),
  day: dayText,
  /** 고객이 본 시각. 그 사이 시간표가 바뀌었으면 받지 않고 다시 보여 준다. */
  start: minute,
  /** 자리가 다 찼을 때 대기한다. */
  wait: z.boolean(),
})
export const passRequestSchema = z.object({
  productId: itemId,
  name: text(20, '이름'),
  phone: phoneSchema,
  agreed: z.literal(true, '개인정보 수집과 이용에 동의해 주세요.'),
})
/** 관리자가 횟수권 하나를 고친다. */
export const passEditSchema = z.object({
  count: amount(1, 200, '횟수', '회'),
  endsOn: dayText,
  status: z.enum(['active', 'stopped']),
  note: optional(300),
})
