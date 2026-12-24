import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import { adminRoutes } from '../../../src/lib/admin-routes'
import AdminMembers from '../../../src/services/admin/page/members'

const meta = {
  id: 'admin-members',
  title: '어드민/회원과 횟수권',
  component: AdminMembers,
  parameters: { nextjs: { navigation: { pathname: adminRoutes.members } } },
} satisfies Meta<typeof AdminMembers>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const Detail: Story = {
  name: '회원 열기',
  play: async ({ canvasElement }) => {
    await userEvent.click(await within(canvasElement).findByRole('button', { name: /^강다온/ }))
    await expect(await within(document.body).findByRole('dialog')).toBeVisible()
  },
}
