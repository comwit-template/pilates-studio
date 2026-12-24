import 'server-only'
import { and, asc, count, eq, inArray, like, or } from 'drizzle-orm'
import { getDb } from '@/server/db'
import { bookings, classSeats, members, passes, passUses } from '@/server/db/schema'
import { uuid } from './id'
import { contains, toPage } from './page'
import type { Pageable, PageRequest } from './types'

export type MemberRow = typeof members.$inferSelect

export async function findById(id: string): Promise<MemberRow | null> {
  const db = await getDb()
  const [row] = await db.select().from(members).where(eq(members.id, id))
  return row ?? null
}

export async function findAll(search: string, { page, limit }: PageRequest): Promise<Pageable<MemberRow>> {
  const db = await getDb()
  const word = contains(search)
  const where = word ? or(like(members.name, word), like(members.phone, word)) : undefined
  const [rows, [{ total }]] = await Promise.all([
    db.select().from(members).where(where).orderBy(asc(members.name), asc(members.id)).limit(limit).offset((page - 1) * limit),
    db.select({ total: count() }).from(members).where(where),
  ])
  return toPage(rows, total, { page, limit })
}

/** 전화번호로 회원을 찾거나 만든다. 이미 있으면 이름은 바꾸지 않는다. */
export async function findOrCreate(name: string, phone: string): Promise<MemberRow> {
  const db = await getDb()
  const now = new Date()
  await db.insert(members).values({ id: uuid(), name, phone, createdAt: now, updatedAt: now }).onConflictDoNothing({ target: members.phone })
  const [row] = await db.select().from(members).where(eq(members.phone, phone))
  return row
}

/** 이름과 메모를 고친다. */
export async function update(id: string, values: Pick<MemberRow, 'name' | 'note'>): Promise<boolean> {
  const db = await getDb()
  const rows = await db.update(members).set({ ...values, updatedAt: new Date() }).where(eq(members.id, id)).returning({ id: members.id })
  return rows.length > 0
}

/** 개인정보라 표시만 숨기지 않고 예약과 횟수권까지 지운다. 남은 예약이 있는지는 부르는 쪽이 먼저 본다. */
export async function remove(id: string): Promise<void> {
  const db = await getDb()
  const mine = db.select({ id: bookings.id }).from(bookings).where(eq(bookings.memberId, id))
  await db.batch([
    db.delete(classSeats).where(inArray(classSeats.bookingId, mine)),
    db.delete(passUses).where(inArray(passUses.bookingId, mine)),
    db.delete(bookings).where(eq(bookings.memberId, id)),
    db.delete(passes).where(and(eq(passes.memberId, id))),
    db.delete(members).where(eq(members.id, id)),
  ])
}
