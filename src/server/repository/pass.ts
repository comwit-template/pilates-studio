import 'server-only'
import { and, asc, count, desc, eq, gte, inArray, sql } from 'drizzle-orm'
import type { PassStatus } from '@/lib/booking'
import { getDb } from '@/server/db'
import { members, passes } from '@/server/db/schema'
import { uuid } from './id'

type Row = typeof passes.$inferSelect
/** used 는 지금까지 쓴 횟수 */
export type PassRow = Row & { used: number }
export type PassMemberRow = PassRow & { memberName: string; phone: string }
export type NewPass = Pick<Row, 'code' | 'memberId' | 'kind' | 'name' | 'count' | 'price' | 'days' | 'status' | 'startsOn' | 'endsOn' | 'consentedAt'>

const used = sql<number>`(select count(*) from pass_uses u where u.pass_id = passes.id)`.mapWith(Number)

export async function create(values: NewPass): Promise<PassRow> {
  const db = await getDb()
  const now = new Date()
  const row = { ...values, id: uuid(), note: '', createdAt: now, updatedAt: now }
  await db.insert(passes).values(row)
  return { ...row, used: 0 }
}

export async function findById(id: string): Promise<PassRow | null> {
  const db = await getDb()
  const [row] = await db.select({ pass: passes, used }).from(passes).where(eq(passes.id, id))
  return row ? { ...row.pass, used: row.used } : null
}

/** 번호와 전화번호가 모두 맞는 횟수권. 회원을 확인하는 유일한 길이다. */
export async function findByKey(code: string, phone: string): Promise<PassMemberRow | null> {
  const db = await getDb()
  const [row] = await db
    .select({ pass: passes, used, memberName: members.name, phone: members.phone })
    .from(passes)
    .innerJoin(members, eq(members.id, passes.memberId))
    .where(and(eq(passes.code, code), eq(members.phone, phone)))
  return row ? { ...row.pass, used: row.used, memberName: row.memberName, phone: row.phone } : null
}

export async function findByMembers(memberIds: string[]): Promise<PassRow[]> {
  if (!memberIds.length) return []
  const db = await getDb()
  const rows = await db.select({ pass: passes, used }).from(passes).where(inArray(passes.memberId, memberIds)).orderBy(desc(passes.createdAt), desc(passes.id))
  return rows.map((row) => ({ ...row.pass, used: row.used }))
}

/** 센터가 확인해야 하는 신청을 먼저 온 것부터 */
export async function findRequested(): Promise<PassMemberRow[]> {
  const db = await getDb()
  const rows = await db
    .select({ pass: passes, used, memberName: members.name, phone: members.phone })
    .from(passes)
    .innerJoin(members, eq(members.id, passes.memberId))
    .where(eq(passes.status, 'requested'))
    .orderBy(asc(passes.createdAt), asc(passes.id))
    .limit(100)
  return rows.map((row) => ({ ...row.pass, used: row.used, memberName: row.memberName, phone: row.phone }))
}

/** from 상태일 때만 고친다. 그 사이 바뀌었으면 false. */
export async function update(id: string, from: PassStatus, values: Partial<Pick<Row, 'status' | 'count' | 'startsOn' | 'endsOn' | 'note'>>): Promise<boolean> {
  const db = await getDb()
  const rows = await db.update(passes).set({ ...values, updatedAt: new Date() }).where(and(eq(passes.id, id), eq(passes.status, from))).returning({ id: passes.id })
  return rows.length > 0
}

/** 아직 확인하지 않은 신청을 지운다. */
export async function removeRequested(id: string): Promise<boolean> {
  const db = await getDb()
  const rows = await db.delete(passes).where(and(eq(passes.id, id), eq(passes.status, 'requested'))).returning({ id: passes.id })
  return rows.length > 0
}

/** 장난 신청을 막을 때 센다. memberId 가 없으면 전체를 센다. */
export async function countSince(since: Date, memberId?: string): Promise<number> {
  const db = await getDb()
  const [{ total }] = await db.select({ total: count() }).from(passes).where(and(gte(passes.createdAt, since), memberId ? eq(passes.memberId, memberId) : undefined))
  return total
}
