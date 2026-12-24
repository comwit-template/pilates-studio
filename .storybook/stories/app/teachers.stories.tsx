import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import Teachers from '../../../src/services/app/page/teachers'

const meta = {
  id: 'app-teachers',
  title: '사용자/강사',
  component: Teachers,
  parameters: { nextjs: { navigation: { pathname: '/teachers' } } },
} satisfies Meta<typeof Teachers>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }

