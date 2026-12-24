import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { adminRoutes } from '../../../src/lib/admin-routes'
import AdminTeachers from '../../../src/services/admin/page/teachers'

const meta = {
  id: 'admin-teachers',
  title: '어드민/강사',
  component: AdminTeachers,
  parameters: { nextjs: { navigation: { pathname: adminRoutes.teachers } } },
} satisfies Meta<typeof AdminTeachers>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }

