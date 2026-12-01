import { Home, metadataFor, VIEWPORT } from './_home/Home'

// 한국어가 기본(/). 브라우저 언어가 영어 · 일본어 · 스페인어면 src/proxy.ts가 /en · /ja · /es 로 보낸다.
export const metadata = metadataFor('ko')
export const viewport = VIEWPORT

export default function Page() {
  return <Home lang="ko" />
}
