'use server'

import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { classRepository, teacherRepository } from '@/server/repository'
import { presentClass, readStudio, studioAction } from '@/server/studio'
import type { AdminTimetableAPI } from '../types'

const _find: AdminTimetableAPI['find'] = () =>
  studioAction(async () => {
    await requireAdmin()
    const [studio, teachers, classes] = await Promise.all([readStudio(), teacherRepository.findAll(), classRepository.findAll()])
    return { classes: classes.map(presentClass), lessons: studio.lessons, teachers: teachers.map(({ id, name, active }) => ({ id, name, active })) }
  })

export const find = createAction(_find)
