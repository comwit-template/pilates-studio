import { fn } from 'storybook/test'
import { passEnd } from '../../../src/lib/booking'
import type { AdminMemberAPI } from '../../../src/services/admin/api/member'
import { data, dayOf } from './admin-data'

const pick = (id: string) => data.members.find((item) => item.id === id)

export const adminMember = {
  findAll: fn<AdminMemberAPI['findAll']>(async (search, { page, limit }) => {
    const found = data.members.filter(({ name, phone }) => [name, phone].some((value) => value.includes(search.trim()))).sort((a, b) => a.name.localeCompare(b.name))
    return { items: structuredClone(found.slice((page - 1) * limit, page * limit)), total: found.length, page, limit, totalPages: Math.ceil(found.length / limit) }
  }),
  find: fn<AdminMemberAPI['find']>(async (id) => {
    const member = pick(id)
    if (!member) return null
    dayOf(data.now.day)
    return structuredClone({ ...member, bookings: [...data.days.values()].flat().filter(({ memberId }) => memberId === id) })
  }),
  requests: fn<AdminMemberAPI['requests']>(async () => structuredClone(data.requests)),
  create: fn<AdminMemberAPI['create']>(async (name, phone) => {
    const id = `new-${data.members.length}`
    data.members.push({ id, name, phone, note: '', passes: [] })
    return id
  }),
  update: fn<AdminMemberAPI['update']>(async (id, values) => {
    Object.assign(pick(id) ?? {}, values)
  }),
  remove: fn<AdminMemberAPI['remove']>(async (id) => {
    data.members = data.members.filter((item) => item.id !== id)
  }),
  issue: fn<AdminMemberAPI['issue']>(async (memberId, productId) => {
    const { id: _id, text: _text, ...product } = data.studio.products.find(({ id }) => id === productId)!
    const member = pick(memberId)!
    member.passes.unshift({ ...product, id: `${memberId}${member.passes.length}`, code: 'NEW2-PASS', used: 0, status: 'active', startsOn: data.now.day, endsOn: passEnd(data.now.day, product.days), note: '' })
  }),
  approve: fn<AdminMemberAPI['approve']>(async (passId) => {
    data.requests = data.requests.filter(({ id }) => id !== passId)
  }),
  decline: fn<AdminMemberAPI['decline']>(async (passId) => {
    data.requests = data.requests.filter(({ id }) => id !== passId)
  }),
  editPass: fn<AdminMemberAPI['editPass']>(async (passId, values) => {
    const pass = data.members.flatMap(({ passes }) => passes).find(({ id }) => id === passId)
    if (pass) Object.assign(pass, values)
  }),
} satisfies AdminMemberAPI
