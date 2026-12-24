import 'server-only'
import { asc, desc, eq } from 'drizzle-orm'
import { getDb } from '@/server/db'
import { teachers } from '@/server/db/schema'
import { uuid } from './id'

export type TeacherRow = typeof teachers.$inferSelect
export type TeacherValues = Pick<TeacherRow, 'name' | 'active' | 'content'>

export async function findAll(filter: { active?: boolean } = {}): Promise<TeacherRow[]> {
  const db = await getDb()
  return db
    .select()
    .from(teachers)
    .where(filter.active === undefined ? undefined : eq(teachers.active, filter.active))
    .orderBy(asc(teachers.position), asc(teachers.id))
}

export async function findById(id: string): Promise<TeacherRow | null> {
  const db = await getDb()
  const [row] = await db.select().from(teachers).where(eq(teachers.id, id))
  return row ?? null
}

/** 새 강사를 맨 뒤에 넣는다. 같은 견본이 이미 있으면 있는 줄의 id 를 주고 added 는 false. */
export async function create(values: TeacherValues, seed?: { key: string; slug: string }): Promise<{ id: string; added: boolean }> {
  const db = await getDb()
  if (seed) {
    const [kept] = await db.select({ id: teachers.id }).from(teachers).where(eq(teachers.seedKey, seed.key))
    if (kept) return { id: kept.id, added: false }
  }
  const [last] = await db.select({ position: teachers.position }).from(teachers).orderBy(desc(teachers.position)).limit(1)
  const id = uuid()
  const now = new Date()
  await db.insert(teachers).values({ ...values, id, slug: seed?.slug ?? id.slice(-12), position: (last?.position ?? 0) + 1, seedKey: seed?.key ?? null, createdAt: now, updatedAt: now })
  return { id, added: true }
}

export async function update(id: string, values: TeacherValues): Promise<boolean> {
  const db = await getDb()
  const rows = await db.update(teachers).set({ ...values, updatedAt: new Date() }).where(eq(teachers.id, id)).returning({ id: teachers.id })
  return rows.length > 0
}

/** 보이는 순서를 ids 의 차례로 다시 매긴다. */
export async function reorder(ids: string[]): Promise<void> {
  const db = await getDb()
  const [first, ...rest] = ids.map((id, index) => db.update(teachers).set({ position: index + 1 }).where(eq(teachers.id, id)))
  if (first) await db.batch([first, ...rest])
}
