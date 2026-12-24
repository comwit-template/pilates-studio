import { fn } from 'storybook/test'
import type { AdminTimetableAPI } from '../../../src/services/admin/api/timetable'
import { data } from './admin-data'

export const adminTimetable = {
  find: fn<AdminTimetableAPI['find']>(async () =>
    structuredClone({ classes: [...data.classes].sort((a, b) => a.start - b.start), lessons: data.studio.lessons, teachers: data.teachers.map(({ id, name, active }) => ({ id, name, active })) }),
  ),
  save: fn<AdminTimetableAPI['save']>(async (id, input) => {
    if (id) data.classes = data.classes.map((item) => (item.id === id ? { ...input, id } : item))
    else data.classes.push({ ...input, id: `new-${data.classes.length}` })
  }),
  remove: fn<AdminTimetableAPI['remove']>(async (id) => {
    data.classes = data.classes.filter((item) => item.id !== id)
  }),
} satisfies AdminTimetableAPI
