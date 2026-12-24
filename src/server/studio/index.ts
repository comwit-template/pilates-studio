import 'server-only'
import { z } from 'zod'
import {
  addDays, formatPhone, isDay, kstNow, momentOf, noPassReason, readCode, returnsUse, sessionsOn, timeOf, usablePasses, type Day, type Minute, type Now, type Session, type WeekClass,
} from '@/lib/booking'
import {
  studioSchema, type Booking, type Lesson, type MemberKey, type Pass, type Studio, type Teacher, type TeacherInput,
} from '@/lib/studio'
import { ActionError } from '@/lib/utils'
import { config } from '@/server/config'
import { bookingRepository, classRepository, passRepository, siteRepository, teacherRepository } from '@/server/repository'
import type { BookingRow, Refused } from '@/server/repository/booking'
import type { ClassRow } from '@/server/repository/class'
import type { PassMemberRow, PassRow } from '@/server/repository/pass'
import type { TeacherRow, TeacherValues } from '@/server/repository/teacher'

type TeacherContent = Omit<TeacherInput, 'name' | 'active'>

export async function readStudio(): Promise<Studio> {
  const content = await siteRepository.find()
  if (!content) throw new ActionError('센터 정보가 아직 없어요. 견본을 먼저 옮겨 주세요.')
  return studioSchema.parse(JSON.parse(content))
}

export const presentTeacherInput = (row: TeacherRow): TeacherInput => ({ ...(JSON.parse(row.content) as TeacherContent), name: row.name, active: row.active })
export function presentTeacher(row: TeacherRow): Teacher {
  const { active: _active, ...teacher } = presentTeacherInput(row)
  return { ...teacher, id: row.id, slug: row.slug }
}
export function toTeacher({ name, active, ...content }: TeacherInput): TeacherValues {
  return { name, active, content: JSON.stringify(content satisfies TeacherContent) }
}

export const presentClass = ({ id, weekday, start, lessonId, teacherId, capacity }: ClassRow): WeekClass => ({ id, weekday, start, lessonId, teacherId, capacity })

export const presentPass = ({ id, code, kind, name, count, used, price, status, startsOn, endsOn }: PassRow): Pass => ({ id, code, kind, name, count, used, price, status, startsOn, endsOn })
/** 주인만 보는 메모와 기한 일수가 붙은 횟수권 */
export const presentAdminPass = (row: PassRow): Pass & { days: number; note: string } => ({ ...presentPass(row), days: row.days, note: row.note })
export const presentBooking = (row: BookingRow & { place?: number | null }): Booking => ({
  id: row.id,
  classId: row.classId,
  day: row.day,
  start: timeOf(row.startsAt),
  minutes: row.minutes,
  lesson: row.lesson,
  teacher: row.teacher,
  status: row.status,
  passId: row.passId,
  returned: row.returned,
  promoted: row.promotedAt !== null,
  place: row.place ?? null,
})

/** 횟수권 번호와 전화번호로 본인을 확인한다. 둘 가운데 무엇이 틀렸는지는 알려 주지 않는다. */
export async function readMemberKey(key: MemberKey): Promise<PassMemberRow | null> {
  return passRepository.findByKey(readCode(key.code), formatPhone(key.phone))
}
/** 예약하고 취소할 수 있는 회원. 센터가 확인하지 않은 신청의 번호로는 회원이 될 수 없다. */
export async function requireMember(key: MemberKey): Promise<PassMemberRow> {
  const pass = await readMemberKey(key)
  if (!pass) throw new ActionError('횟수권 번호와 전화번호를 다시 확인해 주세요.')
  if (pass.status === 'requested') throw new ActionError('센터에서 확인하면 쓸 수 있는 횟수권이에요.')
  return pass
}

export type SessionPlace = { studio: Studio; now: Now; session: Session; lesson: Lesson; teacher: TeacherRow }
/** 한 회차를 지금 모습 그대로 읽는다. 화면이 보낸 시각이 지금 시간표와 다르면 거절한다. */
export async function readSession(classId: string, day: Day, start?: Minute): Promise<SessionPlace> {
  const [studio, row, counts] = await Promise.all([readStudio(), classRepository.findById(classId), classRepository.counts(day, addDays(day, 1))])
  const now = kstNow()
  const lesson = studio.lessons.find(({ id }) => id === row?.lessonId)
  const teacher = row ? await teacherRepository.findById(row.teacherId) : null
  const session = row?.active ? sessionsOn({ classes: [presentClass(row)], closures: studio.hours.closures, rule: studio.booking }, counts, now, day)[0] : undefined
  if (!session || !lesson || !teacher) throw new ActionError('지금은 없는 수업이에요. 시간표를 다시 봐 주세요.')
  if (start !== undefined && start !== session.start) throw new ActionError('그 사이 시간표가 바뀌었어요. 시각을 다시 확인해 주세요.')
  return { studio, now, session, lesson, teacher }
}

const REFUSED: Record<Refused, string> = {
  full: '방금 자리가 다 찼어요.',
  twice: '같은 시각에 이미 예약이나 대기가 있어요.',
  pass: '방금 횟수를 모두 썼어요. 횟수권을 확인해 주세요.',
  gone: '지금은 없는 수업이에요. 시간표를 다시 봐 주세요.',
}
/**
 * 회원 한 명을 회차에 넣는다. 손님 화면과 관리자가 함께 쓴다.
 * 여기서 보는 것은 안내를 위해서다. 정원, 중복, 횟수는 저장할 때 표가 막는다.
 */
export async function enroll(memberId: string, place: SessionPlace, wait: boolean): Promise<Booking> {
  const { session, lesson, teacher } = place
  const passes = await passRepository.findByMembers([memberId])
  const [pass] = usablePasses(passes, lesson.kind, session.day)
  if (!pass) throw new ActionError(noPassReason(passes, lesson.kind, session.day))
  const input = {
    classId: session.id, memberId, passId: pass.id, day: session.day, startsAt: momentOf(session.day, session.start),
    minutes: lesson.minutes, lesson: lesson.name, teacher: teacher.name, kind: lesson.kind,
  }
  const saved = await (wait ? bookingRepository.wait(input) : bookingRepository.book(input))
  if ('refused' in saved) throw new ActionError(REFUSED[saved.refused])
  return presentBooking((await bookingRepository.findById(saved.id))!)
}

/** 자리가 비면 대기한 분을 올린다. 취소 기한이 지난 회차는 갑자기 횟수를 쓰게 되므로 올리지 않는다. */
export async function fillSeats(classId: string, day: Day): Promise<number> {
  // 취소는 이미 끝났다. 그 사이 없어진 수업이면 올릴 자리도 없다.
  const place = await readSession(classId, day).catch((error: unknown) => {
    if (error instanceof ActionError) return null
    throw error
  })
  if (!place) return 0
  const { studio, now, session, lesson } = place
  const open = session.state === 'open' && returnsUse(now, day, session.start, studio.booking)
  return open ? bookingRepository.promote(classId, day, lesson.kind) : 0
}

/** 올린 파일만 저장한다. 다른 사이트의 사진 주소는 받지 않는다. */
export function assertUploaded(value: unknown): void {
  if (Array.isArray(value)) return value.forEach(assertUploaded)
  if (!value || typeof value !== 'object') return
  const base = config.COMWIT_STORAGE_PUBLIC_BASE_URL?.replace(/\/$/, '')
  for (const [key, child] of Object.entries(value)) {
    if ((key === 'url' || key === 'thumb') && typeof child === 'string') {
      if (!base || !child.startsWith(`${base}/`)) throw new ActionError('올린 사진만 쓸 수 있어요. 사진을 다시 올려 주세요.')
    } else assertUploaded(child)
  }
}

export const pageRequest = z.object({ page: z.number().int().min(1).max(10000), limit: z.number().int().min(1).max(50) })
export const recordId = z.uuid()
export const dayValue = z.string().refine(isDay, '날짜를 골라 주세요.')

/** 입력 오류는 사람이 읽는 말로, 나머지 오류는 내용을 숨기고 돌려준다. SQL 오류에는 보낸 내용이 섞일 수 있다. */
export async function studioAction<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work()
  } catch (error) {
    if (error instanceof ActionError) throw error
    if (error instanceof z.ZodError) throw new ActionError(error.issues[0]?.message ?? '입력한 내용을 확인해 주세요.')
    console.error('[studio]', error instanceof Error ? error.name : 'UnknownError')
    throw new ActionError('요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.')
  }
}
