import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import My from '../../../src/services/app/page/my'

const meta = {
  id: 'app-my',
  title: '사용자/내 예약',
  component: My,
  parameters: { nextjs: { navigation: { pathname: '/my' } } },
} satisfies Meta<typeof My>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }

