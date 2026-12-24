'use client'

import { Skeleton } from '@/lib/components/ui/skeleton'
import type { Studio } from '@/lib/studio'
import { AdminPage, AdminPageHeader } from '@/services/admin/_components'
import { useAdminStudio } from '@/services/admin/state/studio'
import { StudioForm } from './studio-form'

export default function AdminStudio() {
  const studio = useAdminStudio((state) => ({ content: state.content.load(), busy: state.busy, actions: state.actions }))
  const { data, isError, error } = studio.content
  return (
    <AdminPage width="4xl">
      <AdminPageHeader title="센터 정보" />
      {isError ? <p role="alert" className="text-body text-destructive">{error}</p> : null}
      {data ? <StudioForm initial={data as Studio} busy={studio.busy} onSave={studio.actions.save} /> : isError ? null : <Skeleton className="h-96 w-full" />}
    </AdminPage>
  )
}
