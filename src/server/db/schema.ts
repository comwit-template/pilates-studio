/**
 * Drizzle ORM Schema
 *
 * This file is loaded by both the app and drizzle-kit. Do not import
 * server-only here; repository modules remain server-only boundaries.
 *
 * 정원이 있는 수업과 횟수권의 뼈대다. 업종을 가리지 않는다. 필라테스, 요가, 원데이 클래스가 같은 표를 쓴다.
 * 센터에만 있는 글과 사진은 site_settings 와 teachers.content 의 JSON 에 둔다.
 *
 *   classes(매주 한 줄) + day = 회차. 회차마다 줄을 만들지 않고 (class_id, day) 로 가리킨다.
 */
import { sql } from 'drizzle-orm'
import { index, integer, primaryKey, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'

export * from './plugin/auth/admin-schema'

const id = () => text('id').primaryKey()
const time = (name: string) => integer(name, { mode: 'timestamp_ms' })
const timestamps = () => ({ createdAt: time('created_at').notNull(), updatedAt: time('updated_at').notNull() })
/** 견본을 옮긴 줄의 이름표. 같은 견본을 두 번 넣지 않는다. */
const seedKey = () => text('seed_key').unique()

/** 센터 정보와 첫 화면처럼 한 벌만 있는 내용. content 는 `Studio` JSON. */
export const siteSettings = sqliteTable(
  'site_settings',
  { id: id(), slug: text('slug').notNull(), content: text('content').notNull(), ...timestamps() },
  (t) => [uniqueIndex('site_settings_slug_uq').on(t.slug)],
)

/** 강사. 지우지 않고 active 로 숨긴다. */
export const teachers = sqliteTable(
  'teachers',
  {
    id: id(),
    slug: text('slug').notNull(),
    name: text('name').notNull(),
    position: integer('position').notNull(),
    active: integer('active', { mode: 'boolean' }).notNull().default(true),
    /** 소개, 사진, 경력 JSON */
    content: text('content').notNull(),
    seedKey: seedKey(),
    ...timestamps(),
  },
  (t) => [uniqueIndex('teachers_slug_uq').on(t.slug), index('teachers_position_idx').on(t.active, t.position, t.id)],
)

/** 주간 시간표 한 줄. 뺀 수업도 지난 예약이 가리키므로 active 로 숨긴다. */
export const classes = sqliteTable(
  'classes',
  {
    id: id(),
    weekday: integer('weekday').notNull(),
    /** 0시부터 센 분 */
    start: integer('start').notNull(),
    /** site_settings 의 lessons 안에 있는 id */
    lessonId: text('lesson_id').notNull(),
    teacherId: text('teacher_id').notNull().references(() => teachers.id),
    capacity: integer('capacity').notNull(),
    active: integer('active', { mode: 'boolean' }).notNull().default(true),
    seedKey: seedKey(),
    ...timestamps(),
  },
  (t) => [index('classes_week_idx').on(t.active, t.weekday, t.start), index('classes_teacher_idx').on(t.teacherId)],
)

/** 하루만 쉬는 수업(휴강) */
export const classClosures = sqliteTable(
  'class_closures',
  {
    classId: text('class_id').notNull().references(() => classes.id),
    day: text('day').notNull(),
    reason: text('reason').notNull().default(''),
    createdAt: time('created_at').notNull(),
  },
  (t) => [primaryKey({ columns: [t.classId, t.day] }), index('class_closures_day_idx').on(t.day)],
)

/** 회원. 가입은 없다. 전화번호 하나에 한 명이고, 횟수권 번호로 본인을 확인한다. */
export const members = sqliteTable(
  'members',
  { id: id(), name: text('name').notNull(), phone: text('phone').notNull(), note: text('note').notNull().default(''), ...timestamps() },
  (t) => [uniqueIndex('members_phone_uq').on(t.phone), index('members_name_idx').on(t.name, t.id)],
)

/** 횟수권 한 장. 산 때의 이름, 횟수, 가격을 그대로 남긴다. 남은 횟수는 count 에서 pass_uses 를 뺀 것이다. */
export const passes = sqliteTable(
  'passes',
  {
    id: id(),
    code: text('code').notNull(),
    memberId: text('member_id').notNull().references(() => members.id),
    kind: text('kind', { enum: ['group', 'private'] }).notNull(),
    name: text('name').notNull(),
    count: integer('count').notNull(),
    price: integer('price').notNull(),
    days: integer('days').notNull(),
    status: text('status', { enum: ['requested', 'active', 'stopped'] }).notNull(),
    /** 쓰기 시작한 날과 마지막 날. 신청만 했을 때는 비어 있다. */
    startsOn: text('starts_on'),
    endsOn: text('ends_on'),
    note: text('note').notNull().default(''),
    consentedAt: time('consented_at'),
    ...timestamps(),
  },
  (t) => [
    uniqueIndex('passes_code_uq').on(t.code),
    index('passes_member_idx').on(t.memberId, t.createdAt),
    index('passes_status_idx').on(t.status, t.createdAt),
  ],
)

/** 예약과 대기. lesson·teacher·minutes 는 예약한 때의 이름을 남긴다. */
export const bookings = sqliteTable(
  'bookings',
  {
    id: id(),
    classId: text('class_id').notNull().references(() => classes.id),
    memberId: text('member_id').notNull().references(() => members.id),
    passId: text('pass_id').notNull().references(() => passes.id),
    day: text('day').notNull(),
    /** 한국 시각 '2026-12-24T19:00' */
    startsAt: text('starts_at').notNull(),
    minutes: integer('minutes').notNull(),
    lesson: text('lesson').notNull(),
    teacher: text('teacher').notNull(),
    status: text('status', { enum: ['booked', 'waiting', 'attended', 'missed', 'cancelled'] }).notNull(),
    /** 취소할 때 횟수를 돌려줬는지 */
    returned: integer('returned', { mode: 'boolean' }).notNull().default(false),
    /** 대기하다가 자리가 나서 예약으로 바뀐 때 */
    promotedAt: time('promoted_at'),
    ...timestamps(),
  },
  (t) => [
    // 한 회원은 같은 시각에 살아 있는 예약이나 대기를 하나만 가진다. 같은 회차를 두 번 잡는 것도 여기서 막힌다.
    uniqueIndex('bookings_member_time_uq').on(t.memberId, t.startsAt).where(sql`${t.status} <> 'cancelled'`),
    index('bookings_class_idx').on(t.classId, t.day, t.status),
    index('bookings_day_idx').on(t.day, t.startsAt),
    index('bookings_member_idx').on(t.memberId, t.startsAt),
    index('bookings_pass_idx').on(t.passId),
  ],
)

/**
 * 잡힌 자리. 회차마다 1번부터 정원까지 번호를 하나씩 갖는다.
 * (수업, 날짜, 자리)가 기본 키이고 정원을 넘는 번호는 null 이 되어 저장되지 않는다. 정원을 지키는 마지막 문이다.
 */
export const classSeats = sqliteTable(
  'class_seats',
  {
    classId: text('class_id').notNull().references(() => classes.id),
    day: text('day').notNull(),
    seat: integer('seat').notNull(),
    bookingId: text('booking_id').notNull().references(() => bookings.id),
  },
  (t) => [primaryKey({ columns: [t.classId, t.day, t.seat] }), uniqueIndex('class_seats_booking_uq').on(t.bookingId), index('class_seats_day_idx').on(t.day)],
)

/**
 * 쓴 횟수. 10회권은 1번부터 10번까지 한 번씩만 쓸 수 있다.
 * 예약할 때 자리와 같은 묶음으로 넣고, 기한 안에 취소하면 지워서 돌려준다. 횟수권을 넘겨 쓰지 못하게 하는 마지막 문이다.
 */
export const passUses = sqliteTable(
  'pass_uses',
  {
    passId: text('pass_id').notNull().references(() => passes.id),
    nth: integer('nth').notNull(),
    bookingId: text('booking_id').notNull().references(() => bookings.id),
  },
  (t) => [primaryKey({ columns: [t.passId, t.nth] }), uniqueIndex('pass_uses_booking_uq').on(t.bookingId)],
)
