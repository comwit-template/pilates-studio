import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import Passes from '../../../src/services/app/page/passes'

const meta = {
  id: 'app-passes',
  title: '사용자/횟수권',
  component: Passes,
  parameters: { nextjs: { navigation: { pathname: '/passes' } } },
} satisfies Meta<typeof Passes>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const Picked: Story = {
  name: '신청하기',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click((await canvas.findAllByRole('radio'))[1])
    await userEvent.click(await canvas.findByRole('button', { name: /신청하기/ }))
    await expect(await canvas.findByText('이름 칸을 채워 주세요.')).toBeVisible()
  },
}
