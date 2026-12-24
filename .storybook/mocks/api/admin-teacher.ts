import { fn } from 'storybook/test'
import type { AdminTeacherAPI } from '../../../src/services/admin/api/teacher'
import { data } from './admin-data'

export const adminTeacher = {
  findAll: fn<AdminTeacherAPI['findAll']>(async () => structuredClone(data.teachers)),
  save: fn<AdminTeacherAPI['save']>(async (id, teacher) => {
    if (id) data.teachers = data.teachers.map((item) => (item.id === id ? { ...teacher, id } : item))
    else data.teachers.push({ ...teacher, id: `teacher-${data.teachers.length}` })
  }),
  reorder: fn<AdminTeacherAPI['reorder']>(async (ids) => {
    data.teachers.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
  }),
} satisfies AdminTeacherAPI
