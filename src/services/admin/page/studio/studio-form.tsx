'use client'

import { useState } from 'react'
import { Button } from '@/lib/components/ui/button'
import { studioSchema, type Studio } from '@/lib/studio'
import { AdminSection, ImageField, RowsEditor, TextInput } from '@/services/admin/_components'
import { LessonSection, ProductSection } from './lesson-section'
import { MapPicker } from './map-picker'
import { BookingSection, HoursSection } from './rule-section'

/** 어느 묶음이 잘못됐는지 사람이 읽는 이름으로 알려 준다. */
const PLACES: Record<string, string> = {
  name: '첫 화면', koreanName: '첫 화면', hero: '첫 화면', lessons: '수업 종류', products: '횟수권', policies: '횟수권 안내', space: '공간',
  hours: '운영 시간과 쉬는 날', booking: '예약 받기', guides: '오시기 전에', location: '오시는 길', contact: '연락처',
}

export function StudioForm({ initial, busy, onSave }: { initial: Studio; busy: boolean; onSave(studio: Studio): Promise<void> }) {
  const [studio, setStudio] = useState(initial)
  const [error, setError] = useState<string | null>(null)
  const put = (change: Partial<Studio>) => {
    setError(null)
    setStudio((now) => ({ ...now, ...change }))
  }
  /** 묶음 하나의 일부만 바꾼다. */
  const set = <K extends 'hero' | 'space' | 'hours' | 'booking' | 'location' | 'contact'>(key: K, change: Partial<Studio[K]>) => {
    setError(null)
    setStudio((now) => ({ ...now, [key]: { ...now[key], ...change } }))
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const parsed = studioSchema.safeParse({ ...studio, lessons: studio.lessons.map((lesson) => ({ ...lesson, steps: lesson.steps.map((step) => step.trim()).filter(Boolean) })) })
    if (!parsed.success) {
      const [issue] = parsed.error.issues
      return setError(`${PLACES[String(issue.path[0])] ?? ''}: ${issue.message}`)
    }
    setError(null)
    await onSave(parsed.data)
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <AdminSection title="첫 화면">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="영어 이름" value={studio.name} helperText="사진 위에서 양끝으로 벌어지는 글자예요. 여섯에서 열 글자가 어울려요." onChange={(name) => put({ name })} />
          <TextInput label="한글 이름" value={studio.koreanName} onChange={(koreanName) => put({ koreanName })} />
          <TextInput label="첫 화면 글" multiline value={studio.hero.title} helperText="두 줄까지가 보기 좋아요." onChange={(title) => set('hero', { title })} />
          <TextInput label="작은 글" multiline value={studio.hero.text} onChange={(text) => set('hero', { text })} />
          <ImageField label="넓은 화면 사진 (가로 3:1)" image={studio.hero.image} onChange={(image) => image && set('hero', { image })} />
          <ImageField label="휴대폰 사진 (세로 2:3)" image={studio.hero.mobileImage} onChange={(mobileImage) => mobileImage && set('hero', { mobileImage })} />
        </div>
      </AdminSection>
      <LessonSection lessons={studio.lessons} onChange={(lessons) => put({ lessons })} />
      <ProductSection products={studio.products} onChange={(products) => put({ products })} />
      <AdminSection title="횟수권 안내" description="기한, 취소, 환불 기준을 센터에서 확인해 적어 주세요.">
        <Guides rows={studio.policies} noun="안내" onChange={(policies) => put({ policies })} />
      </AdminSection>
      <BookingSection booking={studio.booking} onChange={(change) => set('booking', change)} />
      <HoursSection hours={studio.hours} onChange={(change) => set('hours', change)} />
      <AdminSection title="공간">
        <TextInput label="제목" value={studio.space.title} onChange={(title) => set('space', { title })} />
        <ImageField label="첫 화면 아래 사진 (가로 3:2)" image={studio.space.image} onChange={(image) => image && set('space', { image })} />
        <RowsEditor rows={studio.space.scenes} noun="사진" blank={() => ({ name: '', text: '', image: studio.space.image })} onChange={(scenes) => set('space', { scenes })}>
          {(scene, change) => (
            <>
              <TextInput label="이름" value={scene.name} onChange={(name) => change({ name })} />
              <TextInput label="글" value={scene.text} onChange={(text) => change({ text })} />
              <ImageField label="사진 (가로 3:2 또는 세로 4:5)" image={scene.image} onChange={(image) => image && change({ image })} />
            </>
          )}
        </RowsEditor>
      </AdminSection>
      <AdminSection title="오시기 전에">
        <Guides rows={studio.guides} noun="안내" onChange={(guides) => put({ guides })} />
      </AdminSection>
      <AdminSection title="오시는 길">
        <TextInput label="주소" value={studio.location.address} onChange={(address) => set('location', { address })} />
        <TextInput label="지도 주소" value={studio.location.mapUrl} placeholder="https://" helperText="네이버나 카카오 지도의 공유 주소를 넣으면 지도 단추가 생겨요." onChange={(mapUrl) => set('location', { mapUrl })} />
        <div className="flex flex-wrap gap-8">
          <ImageField label="약도 (가로 3:2)" image={studio.location.map} onChange={(map) => map && set('location', { map })} />
          <ImageField label="입구 사진 (가로 3:2)" image={studio.location.image} onChange={(image) => image && set('location', { image })} />
        </div>
        <MapPicker location={studio.location} onMove={(spot) => set('location', spot)} />
        <Guides rows={studio.location.guides} noun="오는 방법" onChange={(guides) => set('location', { guides })} />
      </AdminSection>
      <AdminSection title="연락처">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="전화" value={studio.contact.phone} onChange={(phone) => set('contact', { phone })} />
          <TextInput label="이메일" value={studio.contact.email} onChange={(email) => set('contact', { email })} />
          <TextInput label="대표" value={studio.contact.owner} onChange={(owner) => set('contact', { owner })} />
          <TextInput label="사업자등록번호" value={studio.contact.businessNumber} onChange={(businessNumber) => set('contact', { businessNumber })} />
        </div>
      </AdminSection>
      <div className="sticky bottom-0 z-sticky -mx-5 border-t border-border bg-background px-5 py-4 sm:-mx-8 sm:px-8">
        {error ? <p role="alert" className="mb-3 text-label text-destructive">{error}</p> : null}
        <Button type="submit" disabled={busy} className="h-12 w-full sm:w-48">{busy ? '저장하는 중…' : '저장'}</Button>
      </div>
    </form>
  )
}

function Guides({ rows, noun, onChange }: { rows: Studio['guides']; noun: string; onChange(rows: Studio['guides']): void }) {
  return (
    <RowsEditor rows={rows} noun={noun} blank={() => ({ title: '', text: '' })} onChange={onChange}>
      {(row, change) => (
        <>
          <TextInput label="제목" value={row.title} onChange={(title) => change({ title })} />
          <TextInput label="내용" multiline value={row.text} onChange={(text) => change({ text })} />
        </>
      )}
    </RowsEditor>
  )
}
