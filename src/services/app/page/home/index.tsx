'use client'

import type { StudioView } from '@/lib/studio'
import { useStudio } from '@/services/app/state/studio'
import { Hero } from './hero'
import { LessonList } from './lesson-list'
import { PassLines } from './pass-lines'
import { TeacherWall } from './teacher-wall'
import { Visit } from './visit'
import { WeekLines } from './week-lines'

export default function Home() {
  const studio = useStudio((state) => ({ view: state.view.suspend() }))
  if (!studio.view.data) return null
  const view = studio.view.data as StudioView
  return (
    <>
      <Hero view={view} />
      <WeekLines view={view} />
      <LessonList lessons={view.studio.lessons} />
      <TeacherWall teachers={view.teachers} />
      <PassLines products={view.studio.products} />
      <Visit studio={view.studio} />
    </>
  )
}
