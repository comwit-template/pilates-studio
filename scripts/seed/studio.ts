import 'server-only'
import { sampleData } from '../../src/lib/sample-studio'
import { classRepository, siteRepository, teacherRepository } from '../../src/server/repository'
import { toTeacher } from '../../src/server/studio'

const LOCAL = '/studio/'

/** 견본이 쓰는 사진 주소(`/studio/...`)를 모두 찾는다. 작은 사진까지 포함한다. */
export function sampleFiles(value: unknown = sampleData): string[] {
  const found = new Set<string>()
  const walk = (child: unknown) => {
    if (typeof child === 'string' && child.startsWith(LOCAL)) found.add(child)
    else if (child && typeof child === 'object') Object.values(child).forEach(walk)
  }
  walk(value)
  return [...found]
}

/** 견본 주소를 저장소 주소로 바꾼 사본을 만든다. */
function withUploads<T>(value: T, uploads: Record<string, string>): T {
  return JSON.parse(JSON.stringify(value), (_key, child: unknown) => {
    if (typeof child !== 'string' || !child.startsWith(LOCAL)) return child
    const url = uploads[child]
    if (!url) throw new Error(`아직 올리지 않은 견본 사진이 있습니다: ${child}`)
    return url
  }) as T
}

/**
 * 견본 센터 정보, 강사, 주간 시간표를 DB 로 옮긴다.
 * 다시 실행하면 없는 것만 채우고 관리자가 고치거나 뺀 것은 건드리지 않는다.
 * 견본 예약 현황과 견본 횟수권은 가짜이므로 옮기지 않는다. 옮긴 뒤에는 모든 자리가 비어 있다.
 */
export async function seedStudio(uploads: Record<string, string>, data: typeof sampleData = sampleData) {
  const { studio, teachers, classes } = withUploads(data, uploads)
  const ids = new Map<string, string>()
  let added = 0
  for (const { slug, ...teacher } of teachers) {
    const saved = await teacherRepository.create(toTeacher(teacher), { key: `teacher:${slug}`, slug })
    ids.set(slug, saved.id)
    if (saved.added) added += 1
  }
  for (const { slug, teacherId, ...item } of classes) {
    const id = ids.get(teacherId)
    if (!id) throw new Error(`시간표에 없는 강사가 있습니다: ${teacherId}`)
    if (await classRepository.create({ ...item, teacherId: id }, `class:${slug}`)) added += 1
  }
  const studioKept = (await siteRepository.find()) !== null
  if (!studioKept) await siteRepository.save(studio)
  return { added, studioKept }
}
