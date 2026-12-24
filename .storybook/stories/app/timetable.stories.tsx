import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import Timetable from '../../../src/services/app/page/timetable'

const meta = {
  id: 'app-timetable',
  title: '사용자/시간표',
  component: Timetable,
  parameters: { nextjs: { navigation: { pathname: '/timetable' } } },
} satisfies Meta<typeof Timetable>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const Filtered: Story = {
  name: '수업 하나만',
  parameters: { nextjs: { navigation: { pathname: '/timetable', query: { lesson: 'basic' } } } },
}
export const Opened: Story = {
  name: '수업 열기',
  play: async ({ canvasElement }) => {
    const [first] = (await within(canvasElement).findAllByRole('button', { name: /자리$/ })).filter((element) => element.offsetParent)
    await userEvent.click(first)
  },
}
