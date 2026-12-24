'use server'

import { createAction } from '@/lib/utils'
import { classRepository, teacherRepository } from '@/server/repository'
import { presentClass, presentTeacher, readStudio, studioAction } from '@/server/studio'
import type { StudioAPI } from '../types'

const _find: StudioAPI['find'] = () =>
  studioAction(async () => {
    const [studio, teachers, classes] = await Promise.all([readStudio(), teacherRepository.findAll({ active: true }), classRepository.findAll()])
    return { studio, teachers: teachers.map(presentTeacher), classes: classes.map(presentClass) }
  })

export const find = createAction(_find)
