import 'server-only'
import { and, asc, eq, exists, gte, inArray, lt, sql } from 'drizzle-orm'
import type { SessionCount } from '@/lib/booking'
import { getDb } from '@/server/db'
import { bookings, classClosures, classes, classSeats, passUses } from '@/server/db/schema'
import { uuid } from './id'

export type ClassRow = typeof classes.$inferSelect
export type ClassValues = Pick<ClassRow, 'weekday' | 'start' | 'lessonId' | 'teacherId' | 'capacity'>

export async function findAll(): Promise<ClassRow[]> {
  const db = await getDb()
  return db.select().from(classes).where(eq(classes.active, true)).orderBy(asc(classes.weekday), asc(classes.start), asc(classes.id))
}

export async function findById(id: string): Promise<ClassRow | null> {
  const db = await getDb()
  const [row] = await db.select().from(classes).where(eq(classes.id, id))
  return row ?? null
}

/** 새 수업을 시간표에 넣는다. 같은 견본이 이미 있으면 false. */
export async function create(values: ClassValues, seedKey?: string): Promise<boolean> {
  const db = await getDb()
  const now = new Date()
  const rows = await db
    .insert(classes)
    .values({ ...values, id: uuid(), active: true, seedKey: seedKey ?? null, createdAt: now, updatedAt: now })
    .onConflictDoNothing({ target: classes.seedKey })
    .returning({ id: classes.id })
  return rows.length > 0
}

/** 시간표를 고치고, 앞으로 올 예약에 적힌 수업과 강사 이름도 같은 묶음에서 바꾼다. */
export async function update(id: string, values: ClassValues, names: { lesson: string; teacher: string; minutes: number }, now: string): Promise<boolean> {
  const db = await getDb()
  const updatedAt = new Date()
  const [rows] = await db.batch([
    db.update(classes).set({ ...values, updatedAt }).where(and(eq(classes.id, id), eq(classes.active, true))).returning({ id: classes.id }),
    db.update(bookings).set({ ...names, updatedAt }).where(and(eq(bookings.classId, id), gte(bookings.startsAt, now), inArray(bookings.status, ['booked', 'waiting']))),
  ])
  return rows.length > 0
}

/** 시간표에서 뺀다. 지난 예약이 가리키므로 줄은 남긴다. */
export async function remove(id: string): Promise<boolean> {
  const db = await getDb()
  const rows = await db.update(classes).set({ active: false, updatedAt: new Date() }).where(and(eq(classes.id, id), eq(classes.active, true))).returning({ id: classes.id })
  return rows.length > 0
}

/** from 부터 to 앞까지 회차마다 잡힌 자리, 대기, 휴강. 아무도 없는 회차는 빠진다. */
export async function counts(from: string, to: string): Promise<SessionCount[]> {
  const db = await getDb()
  const total = sql<number>`count(*)`.mapWith(Number)
  const [seats, waits, closures] = await db.batch([
    db.select({ classId: classSeats.classId, day: classSeats.day, total }).from(classSeats).where(and(gte(classSeats.day, from), lt(classSeats.day, to))).groupBy(classSeats.classId, classSeats.day),
    db.select({ classId: bookings.classId, day: bookings.day, total }).from(bookings).where(and(gte(bookings.day, from), lt(bookings.day, to), eq(bookings.status, 'waiting'))).groupBy(bookings.classId, bookings.day),
    db.select().from(classClosures).where(and(gte(classClosures.day, from), lt(classClosures.day, to))),
  ])
  const found = new Map<string, SessionCount>()
  const at = ({ classId, day }: { classId: string; day: string }) => {
    const key = `${classId}@${day}`
    const count = found.get(key) ?? { classId, day, taken: 0, waiting: 0, closed: null }
    found.set(key, count)
    return count
  }
  for (const row of seats) at(row).taken = row.total
  for (const row of waits) at(row).waiting = row.total
  for (const row of closures) at(row).closed = row.reason || '휴강'
  return [...found.values()]
}

/**
 * 그날 수업을 쉰다. 휴강 표시, 예약과 대기 취소, 자리 비우기, 횟수 돌려주기를 한 묶음으로 한다.
 * 센터가 쉬는 것이라 취소 기한이 지났어도 횟수를 돌려준다. 취소한 예약 수를 준다.
 */
export async function close(classId: string, day: string, reason: string): Promise<number> {
  const db = await getDb()
  const now = new Date()
  const here = and(eq(bookings.classId, classId), eq(bookings.day, day))
  const mine = (column: typeof classSeats.bookingId | typeof passUses.bookingId) =>
    exists(db.select({ id: bookings.id }).from(bookings).where(and(here, eq(bookings.id, column), eq(bookings.status, 'cancelled'), eq(bookings.returned, true))))
  const [, rows] = await db.batch([
    db.insert(classClosures).values({ classId, day, reason, createdAt: now }).onConflictDoUpdate({ target: [classClosures.classId, classClosures.day], set: { reason } }),
    db.update(bookings).set({ status: 'cancelled', returned: true, updatedAt: now }).where(and(here, inArray(bookings.status, ['booked', 'waiting']))).returning({ id: bookings.id }),
    db.delete(classSeats).where(and(eq(classSeats.classId, classId), eq(classSeats.day, day), mine(classSeats.bookingId))),
    db.delete(passUses).where(mine(passUses.bookingId)),
  ])
  return rows.length
}

/** 휴강을 푼다. 취소한 예약은 되살리지 않는다. */
export async function reopen(classId: string, day: string): Promise<void> {
  const db = await getDb()
  await db.delete(classClosures).where(and(eq(classClosures.classId, classId), eq(classClosures.day, day)))
}
