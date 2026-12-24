'use server'

import { teacherSchema } from '@/lib/studio'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { classRepository, teacherRepository } from '@/server/repository'
import { assertUploaded, recordId, studioAction, toTeacher } from '@/server/studio'
import type { AdminTeacherAPI } from '../types'

const _save: AdminTeacherAPI['save'] = (id, input) =>
  studioAction(async () => {
    await requireAdmin()
    const teacher = teacherSchema.parse(input)
    assertUploaded(teacher)
    if (id === null) {
      await teacherRepository.create(toTeacher(teacher))
      return
    }
    const teacherId = recordId.parse(id)
    if (!teacher.active && (await classRepository.findAll()).some((item) => item.teacherId === teacherId))
      throw new ActionError('시간표에 이 강사의 수업이 있어요. 수업을 다른 강사로 바꾸거나 뺀 뒤 숨겨 주세요.')
    if (!(await teacherRepository.update(teacherId, toTeacher(teacher)))) throw new ActionError('강사를 찾지 못했어요.')
  })

export const save = createAction(_save)
