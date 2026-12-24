'use client'

import { KINDS, type Kind, type Studio } from '@/lib/studio'
import { AdminSection, ImageField, NumberInput, PickChips, RowsEditor, TextInput } from '@/services/admin/_components'

const newId = () => crypto.randomUUID().slice(0, 8)
const kindOf = (label: string): Kind => (label === KINDS.private ? 'private' : 'group')

/** 수업 종류. 몇 시에 여는지는 주간 시간표에서 정한다. */
export function LessonSection({ lessons, onChange }: { lessons: Studio['lessons']; onChange(lessons: Studio['lessons']): void }) {
  return (
    <AdminSection title="수업 종류" description="여기에 더한 수업을 주간 시간표에 넣어요. 몸매나 통증이 좋아진다고 약속하는 말은 쓰지 말아 주세요.">
      <RowsEditor rows={lessons} noun="수업" blank={() => ({ id: newId(), name: '', kind: 'group' as const, minutes: 50, level: '', summary: '', detail: '', steps: [''], image: lessons[0].image })} onChange={onChange}>
        {(row, change) => (
          <>
            <TextInput label="이름" value={row.name} onChange={(name) => change({ name })} />
            <TextInput label="난이도" value={row.level} placeholder="처음이어도 좋아요" onChange={(level) => change({ level })} />
            <PickChips label="쓰는 횟수권" options={Object.values(KINDS)} value={KINDS[row.kind]} onChange={(label) => change({ kind: kindOf(label) })} />
            <NumberInput label="수업 시간" unit="분" value={row.minutes} onChange={(minutes) => change({ minutes })} />
            <div className="sm:col-span-2"><TextInput label="한 줄 설명" value={row.summary} onChange={(summary) => change({ summary })} /></div>
            <TextInput label="설명" multiline value={row.detail} onChange={(detail) => change({ detail })} />
            <TextInput label="하는 순서" multiline helperText="한 줄에 하나씩 적어 주세요." value={row.steps.join('\n')} onChange={(value) => change({ steps: value.split('\n') })} />
            <ImageField label="사진 (가로 3:2)" image={row.image} onChange={(image) => image && change({ image })} />
          </>
        )}
      </RowsEditor>
    </AdminSection>
  )
}

export function ProductSection({ products, onChange }: { products: Studio['products']; onChange(products: Studio['products']): void }) {
  return (
    <AdminSection title="횟수권" description="여기를 고쳐도 이미 판 횟수권은 그대로예요. 판 것은 회원과 횟수권에서 고쳐 주세요.">
      <RowsEditor rows={products} noun="횟수권" blank={() => ({ id: newId(), name: '', kind: 'group' as const, count: 10, days: 60, price: 0, text: '' })} onChange={onChange}>
        {(row, change) => (
          <>
            <TextInput label="이름" value={row.name} onChange={(name) => change({ name })} />
            <PickChips label="쓰는 수업" options={Object.values(KINDS)} value={KINDS[row.kind]} onChange={(label) => change({ kind: kindOf(label) })} />
            <NumberInput label="횟수" unit="회" value={row.count} onChange={(count) => change({ count })} />
            <NumberInput label="기한" unit="일" value={row.days} onChange={(days) => change({ days })} />
            <NumberInput label="가격" unit="원" value={row.price} onChange={(price) => change({ price })} />
            <TextInput label="한 줄 설명" value={row.text} onChange={(text) => change({ text })} />
          </>
        )}
      </RowsEditor>
    </AdminSection>
  )
}
