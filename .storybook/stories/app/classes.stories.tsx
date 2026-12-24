import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import Classes from '../../../src/services/app/page/classes'

const meta = {
  id: 'app-classes',
  title: '사용자/수업',
  component: Classes,
  parameters: { nextjs: { navigation: { pathname: '/classes' } } },
} satisfies Meta<typeof Classes>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }

