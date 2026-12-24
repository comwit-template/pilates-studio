import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import { adminRoutes } from '../../../src/lib/admin-routes'
import AdminTimetable from '../../../src/services/admin/page/timetable'

const meta = {
  id: 'admin-timetable',
  title: '어드민/주간 시간표',
  component: AdminTimetable,
  parameters: { nextjs: { navigation: { pathname: adminRoutes.timetable } } },
} satisfies Meta<typeof AdminTimetable>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const Editing: Story = {
  name: '수업 고치기',
  play: async ({ canvasElement }) => {
    await userEvent.click((await within(canvasElement).findAllByRole('button', { name: /고치기$/ }))[0])
    await expect(await within(document.body).findByRole('dialog')).toBeVisible()
  },
}
