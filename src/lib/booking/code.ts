const LETTERS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'

/** 횟수권 번호와 예약 번호. 헷갈리는 0·O·1·I 를 뺀 여덟 글자. 32개라 치우침 없이 고른다. */
export function newCode(): string {
  const picked = [...crypto.getRandomValues(new Uint8Array(8))].map((byte) => LETTERS[byte % 32]).join('')
  return `${picked.slice(0, 4)}-${picked.slice(4)}`
}
/** 적어 준 번호를 저장한 모양으로 바꾼다. */
export function readCode(value: string): string {
  const letters = value.toUpperCase().replaceAll(/[^0-9A-Z]/g, '').slice(0, 8)
  return letters.length > 4 ? `${letters.slice(0, 4)}-${letters.slice(4)}` : letters
}
