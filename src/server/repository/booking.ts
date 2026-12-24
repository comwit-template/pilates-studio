import 'server-only'
import { and, asc, eq, exists, gt, gte, inArray, sql } from 'drizzle-orm'
import { getDb } from '@/server/db'
import { bookings, classClosures, classes, classSeats, members, passes, passUses } from '@/server/db/schema'
import { uuid } from './id'

export type BookingRow = typeof bookings.$inferSelect
export type RosterRow = BookingRow & { memberName: string; phone: string; memberNote: string }
export type NewBooking = Pick<BookingRow, 'classId' | 'memberId' | 'passId' | 'day' | 'startsAt' | 'minutes' | 'lesson' | 'teacher'> & { kind: 'group' | 'private' }
/** 저장하지 못한 까닭. full 정원이 참, twice 같은 시각에 이미 예약이나 대기가 있음, pass 횟수권을 쓸 수 없음, gone 수업이 없어짐 */
export type Refused = 'full' | 'twice' | 'pass' | 'gone'

const LIVE = ['booked', 'waiting'] as const

/**
 * 그 회차에서 비어 있는 가장 작은 자리 번호. 정원이 찼거나 휴강이면 null 이고,
 * seat 는 null 을 받지 않으므로 묶음 전체가 되돌아간다. 세고 나서 넣지 않고 넣는 순간에 센다.
 */
const freeSeat = (classId: string, day: string) => sql<number>`(
  select min(n.seat) from (
    select 1 as seat union all
    select s.seat + 1 from ${classSeats} s where s.class_id = ${classId} and s.day = ${day}
  ) n join ${classes} c on c.id = ${classId}
  where c.active = 1 and n.seat <= c.capacity
    and (select count(*) from ${classSeats} s where s.class_id = ${classId} and s.day = ${day}) < c.capacity
    and not exists (select 1 from ${classSeats} s where s.class_id = ${classId} and s.day = ${day} and s.seat = n.seat)
    and not exists (select 1 from ${classClosures} x where x.class_id = ${classId} and x.day = ${day})
)`
/** 이 횟수권에서 아직 쓰지 않은 가장 작은 번호. 남은 횟수가 없거나 기한 밖이거나 다른 회원의 것이면 null 이다. */
const freeUse = (passId: string, memberId: string, kind: string, day: string) => sql<number>`(
  select min(n.nth) from (
    select 1 as nth union all
    select u.nth + 1 from ${passUses} u where u.pass_id = ${passId}
  ) n join ${passes} p on p.id = ${passId}
  where p.member_id = ${memberId} and p.kind = ${kind} and p.status = 'active' and ${day} between p.starts_on and p.ends_on
    and n.nth <= p.count and (select count(*) from ${passUses} u where u.pass_id = ${passId}) < p.count
    and not exists (select 1 from ${passUses} u where u.pass_id = ${passId} and u.nth = n.nth)
)`

/** 저장이 막힌 까닭을 표에서 찾는다. 드라이버마다 오류 모양이 달라 오류 글을 읽지 않는다. */
async function refusedWhy({ classId, day, memberId, startsAt, passId, kind }: NewBooking, own?: string): Promise<Refused | null> {
  const db = await getDb()
  const [mine] = await db
    .select({ id: bookings.id })
    .from(bookings)
    .where(and(eq(bookings.memberId, memberId), eq(bookings.startsAt, startsAt), sql`${bookings.status} <> 'cancelled'`, own ? sql`${bookings.id} <> ${own}` : undefined))
  if (mine) return 'twice'
  const [open] = await db
    .select({ seat: freeSeat(classId, day), nth: freeUse(passId, memberId, kind, day) })
    .from(classes)
    .where(and(eq(classes.id, classId), eq(classes.active, true)))
  if (!open) return 'gone'
  if (open.seat === null) return 'full'
  return open.nth === null ? 'pass' : null
}

/**
 * 예약, 자리, 횟수 1회를 한 묶음으로 저장한다. 셋 가운데 하나라도 안 되면 아무것도 남지 않는다.
 * 먼저 세어 보고 넣는 방식은 두 요청이 동시에 오면 둘 다 통과하므로 쓰지 않는다.
 */
export async function book(input: NewBooking): Promise<{ id: string } | { refused: Refused }> {
  const db = await getDb()
  const { kind, ...values } = input
  // 까닭을 찾는 사이 자리가 다시 나면 한 번 더 넣어 본다.
  for (let tries = 0; tries < 3; tries += 1) {
    const id = uuid()
    const now = new Date()
    try {
      await db.batch([
        db.insert(bookings).values({ ...values, id, status: 'booked', createdAt: now, updatedAt: now }),
        db.insert(classSeats).values({ classId: values.classId, day: values.day, seat: freeSeat(values.classId, values.day), bookingId: id }),
        db.insert(passUses).values({ passId: values.passId, nth: freeUse(values.passId, values.memberId, kind, values.day), bookingId: id }),
      ])
      return { id }
    } catch (error) {
      const refused = await refusedWhy(input)
      if (refused) return { refused }
      if (tries === 2) throw error
    }
  }
  return { refused: 'full' }
}

/** 대기한다. 횟수는 자리가 나서 예약으로 바뀔 때 쓴다. */
export async function wait({ kind: _kind, ...values }: NewBooking): Promise<{ id: string } | { refused: Refused }> {
  const db = await getDb()
  const id = uuid()
  const now = new Date()
  const rows = await db
    .insert(bookings)
    .values({ ...values, id, status: 'waiting', createdAt: now, updatedAt: now })
    .onConflictDoNothing()
    .returning({ id: bookings.id })
  return rows.length ? { id } : { refused: 'twice' }
}

/**
 * 예약이나 대기를 취소하고 자리를 비운다. returned 면 쓴 횟수도 같은 묶음에서 지워 돌려준다.
 * 이미 다른 상태로 바뀌었으면 아무것도 하지 않고 false.
 */
export async function cancel(id: string, from: 'booked' | 'waiting', returned: boolean): Promise<boolean> {
  const db = await getDb()
  // 취소가 실제로 된 줄에서만 자리와 횟수를 지운다. 두 취소가 겹쳐도 먼저 된 쪽의 returned 를 따른다.
  const done = (withUse: boolean) =>
    exists(db.select({ id: bookings.id }).from(bookings).where(and(eq(bookings.id, id), eq(bookings.status, 'cancelled'), withUse ? eq(bookings.returned, true) : undefined)))
  const [rows] = await db.batch([
    db.update(bookings).set({ status: 'cancelled', returned, updatedAt: new Date() }).where(and(eq(bookings.id, id), eq(bookings.status, from))).returning({ id: bookings.id }),
    db.delete(classSeats).where(and(eq(classSeats.bookingId, id), done(false))),
    db.delete(passUses).where(and(eq(passUses.bookingId, id), done(true))),
  ])
  return rows.length > 0
}

/**
 * 빈자리를 대기한 순서대로 채운다. 자리와 횟수를 예약과 똑같이 한 묶음으로 잡는다.
 * 횟수권을 쓸 수 없는 사람은 건너뛰고 대기로 남긴다. 예약으로 바뀐 수를 준다.
 */
export async function promote(classId: string, day: string, kind: 'group' | 'private'): Promise<number> {
  const db = await getDb()
  const waiting = await db
    .select()
    .from(bookings)
    .where(and(eq(bookings.classId, classId), eq(bookings.day, day), eq(bookings.status, 'waiting')))
    .orderBy(asc(bookings.createdAt), asc(bookings.id))
  let promoted = 0
  for (const row of waiting) {
    const cards = await db
      .select({ id: passes.id })
      .from(passes)
      .where(and(eq(passes.memberId, row.memberId), eq(passes.kind, kind), eq(passes.status, 'active')))
      .orderBy(asc(passes.endsOn), asc(passes.id))
    for (const { id: passId } of cards) {
      const now = new Date()
      // 그 사이 본인이 대기를 취소했으면 null 이 되어 묶음이 되돌아간다.
      const own = sql<string>`(select ${bookings.id} from ${bookings} where ${bookings.id} = ${row.id} and ${bookings.status} = 'booked')`
      try {
        await db.batch([
          db.update(bookings).set({ status: 'booked', passId, promotedAt: now, updatedAt: now }).where(and(eq(bookings.id, row.id), eq(bookings.status, 'waiting'))),
          db.insert(classSeats).values({ classId, day, seat: freeSeat(classId, day), bookingId: own }),
          db.insert(passUses).values({ passId, nth: freeUse(passId, row.memberId, kind, day), bookingId: own }),
        ])
        promoted += 1
        break
      } catch (error) {
        const refused = await refusedWhy({ ...row, passId, kind }, row.id)
        if (refused === 'full' || refused === 'gone') return promoted
        // 횟수권 문제면 다음 횟수권으로, 본인이 취소했거나 다른 요청이 먼저 올렸으면 다음 사람으로 간다.
        if (refused !== 'pass' && (await findById(row.id))?.status === 'waiting') throw error
      }
    }
  }
  return promoted
}

export async function findById(id: string): Promise<BookingRow | null> {
  const db = await getDb()
  const [row] = await db.select().from(bookings).where(eq(bookings.id, id))
  return row ?? null
}

/** 한 회원의 예약을 늦은 것부터. place 는 대기 순서다. */
export async function findByMember(memberId: string, limit = 60): Promise<(BookingRow & { place: number | null })[]> {
  const db = await getDb()
  // 표 하나만 읽을 때 Drizzle 이 칸 이름에서 표 이름을 떼므로 바깥 줄은 bookings.* 로 직접 적는다.
  const place = sql<number | null>`case when bookings.status = 'waiting' then (
    select count(*) from bookings w where w.class_id = bookings.class_id and w.day = bookings.day and w.status = 'waiting'
      and (w.created_at < bookings.created_at or (w.created_at = bookings.created_at and w.id <= bookings.id))
  ) end`
  const rows = await db.select({ booking: bookings, place }).from(bookings).where(eq(bookings.memberId, memberId)).orderBy(sql`${bookings.startsAt} desc`, sql`${bookings.id} desc`).limit(limit)
  return rows.map((row) => ({ ...row.booking, place: row.place === null ? null : Number(row.place) }))
}

/** 하루의 출석부. 취소한 사람도 아래에 함께 준다. */
export async function findDay(day: string): Promise<RosterRow[]> {
  const db = await getDb()
  const rows = await db
    .select({ booking: bookings, memberName: members.name, phone: members.phone, memberNote: members.note })
    .from(bookings)
    .innerJoin(members, eq(members.id, bookings.memberId))
    .where(eq(bookings.day, day))
    .orderBy(asc(bookings.startsAt), asc(bookings.createdAt), asc(bookings.id))
  return rows.map((row) => ({ ...row.booking, memberName: row.memberName, phone: row.phone, memberNote: row.memberNote }))
}

/** 출석을 적는다. 화면에서 보던 상태가 아니면 false. 자리와 횟수는 그대로 둔다. */
export async function mark(id: string, from: 'booked' | 'attended' | 'missed', to: 'booked' | 'attended' | 'missed'): Promise<boolean> {
  const db = await getDb()
  const rows = await db.update(bookings).set({ status: to, updatedAt: new Date() }).where(and(eq(bookings.id, id), eq(bookings.status, from))).returning({ id: bookings.id })
  return rows.length > 0
}

/** 아직 오지 않은 예약과 대기가 있는 날. 수업을 빼거나 쉬는 날을 정하기 전에 본다. */
export async function upcomingDays(now: string, filter: { classId?: string; memberId?: string } = {}): Promise<string[]> {
  const db = await getDb()
  const rows = await db
    .selectDistinct({ day: bookings.day })
    .from(bookings)
    .where(
      and(
        gt(bookings.startsAt, now),
        inArray(bookings.status, [...LIVE]),
        filter.classId ? eq(bookings.classId, filter.classId) : undefined,
        filter.memberId ? eq(bookings.memberId, filter.memberId) : undefined,
      ),
    )
    .orderBy(asc(bookings.day))
  return rows.map(({ day }) => day)
}

/** 대기가 있는 앞으로의 회차. 정원을 늘렸을 때 채운다. */
export async function waitingDays(classId: string, now: string): Promise<{ day: string; startsAt: string }[]> {
  const db = await getDb()
  return db
    .selectDistinct({ day: bookings.day, startsAt: bookings.startsAt })
    .from(bookings)
    .where(and(eq(bookings.classId, classId), gte(bookings.startsAt, now), eq(bookings.status, 'waiting')))
    .orderBy(asc(bookings.startsAt))
}
