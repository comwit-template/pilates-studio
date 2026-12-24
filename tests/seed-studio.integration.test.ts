import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { Database } from '@/server/db'
import { temporaryDb } from './helpers'

const context = vi.hoisted(() => ({ db: null as Database | null }))
vi.mock('@/server/db', () => ({ getDb: async () => context.db! }))

import { sampleFiles, seedStudio } from '../scripts/seed/studio'
import { sampleData, sampleStudioApi } from '@/lib/sample-studio'
import type { StudioView } from '@/lib/studio'
import { classRepository, siteRepository, teacherRepository } from '@/server/repository'
import { booking } from '@/services/app/api/booking'
import { studio } from '@/services/app/api/studio'

const BASE = 'https://assets.invalid'
const uploads = Object.fromEntries(sampleFiles().map((file) => [file, BASE + file]))
/** 저장소 주소와 새로 붙은 id 를 견본의 이름표로 바꾸면 견본과 같아야 한다. */
function comparable({ studio: content, teachers, classes }: StudioView) {
  const slugs = new Map(teachers.map(({ id, slug }) => [id, slug]))
  const list = classes.map(({ id: _id, teacherId, ...item }) => ({ ...item, teacher: slugs.get(teacherId) }))
  list.sort((a, b) => a.weekday - b.weekday || a.start - b.start || a.lessonId.localeCompare(b.lessonId))
  return JSON.parse(JSON.stringify({ content, teachers: teachers.map(({ id: _id, ...teacher }) => teacher), list }).replaceAll(BASE, '')) as unknown
}
const everything = sampleData.teachers.length + sampleData.classes.length

let close: () => void
beforeEach(async () => {
  const temporary = await temporaryDb()
  context.db = temporary.db
  close = temporary.close
})
afterEach(() => close())

it('옮긴 뒤 손님 화면의 내용이 견본과 같고, 견본 예약은 옮기지 않아 모든 자리가 비어 있다', async () => {
  expect(await seedStudio(uploads)).toEqual({ added: everything, studioKept: false })
  expect(comparable(await studio.find())).toEqual(comparable(await sampleStudioApi.find()))
  expect((await booking.week()).counts).toEqual([])
})

it('다시 실행해도 두 번 들어가지 않고, 고치거나 뺀 것을 되돌리지 않는다', async () => {
  await seedStudio(uploads)
  const view = await studio.find()
  await siteRepository.save({ ...view.studio, koreanName: '우리 센터' })
  const [teacher] = await teacherRepository.findAll()
  await teacherRepository.update(teacher.id, { name: '고친 이름', active: true, content: teacher.content })
  const [first, second] = await classRepository.findAll()
  await classRepository.remove(first.id)
  await classRepository.update(second.id, { ...second, capacity: 2 }, { lesson: '', teacher: '', minutes: 50 }, '2026-12-24T00:00')

  expect(await seedStudio(uploads)).toEqual({ added: 0, studioKept: true })
  const after = await studio.find()
  expect([after.studio.koreanName, after.teachers[0].name, after.classes.length]).toEqual(['우리 센터', '고친 이름', sampleData.classes.length - 1])
  expect(after.classes.find(({ id }) => id === second.id)!.capacity).toBe(2)
})

it('사진을 다 올리지 못했으면 아무것도 넣지 않고, 다음 실행이 채운다', async () => {
  const missing = { ...uploads }
  delete missing[sampleFiles()[0]]
  await expect(seedStudio(missing)).rejects.toThrow('아직 올리지 않은')
  expect(await teacherRepository.findAll()).toEqual([])
  expect((await seedStudio(uploads)).added).toBe(everything)
})
