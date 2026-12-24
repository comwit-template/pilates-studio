import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import { adminRoutes } from '../../../src/lib/admin-routes'
import AdminBookings from '../../../src/services/admin/page/bookings'

const meta = {
  id: 'admin-bookings',
  title: '어드민/예약',
  component: AdminBookings,
  parameters: { nextjs: { navigation: { pathname: adminRoutes.dashboard } } },
} satisfies Meta<typeof AdminBookings>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const Adding: Story = {
  name: '회원 넣기',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(await canvas.findByRole('button', { name: '다음 날' }))
    const add = canvas.queryAllByRole('button', { name: /회원 넣기|에 회원 넣기/ })
    if (add.length) {
      await userEvent.click(add[0])
      await expect(await within(document.body).findByRole('dialog')).toBeVisible()
    }
  },
}
