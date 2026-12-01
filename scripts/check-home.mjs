// avoca.im 첫 화면(렙업 · 모냐구 · 왜냐구 안내) 판정.
//
//   node scripts/check-home.mjs [기준 주소]           — 내용 · 링크 · 법적 문서 (H1–H7)
//   node scripts/check-home.mjs [기준 주소] --live    — + 유튜브 채널 실제 이름 대조 (H8, 네트워크)
//   PLAYWRIGHT_PATH=<…/node_modules/playwright> node scripts/check-home.mjs [기준 주소] --browser [--shots <폴더>]
//                                                     — + 화면 판정 (B1–B3, 브라우저)
//
// 기준 주소 기본값 http://localhost:3000. 출력 마지막 줄이 「통과 N/M」, 하나라도 실패면 종료 코드 1.

import { pathToFileURL } from 'node:url'
import { join } from 'node:path'
import { mkdirSync } from 'node:fs'

const args = process.argv.slice(2)
const base = (args.find((a) => /^https?:\/\//.test(a)) || 'http://localhost:3000').replace(/\/$/, '')
const live = args.includes('--live')
const browser = args.includes('--browser')
const shotsDir = args.includes('--shots') ? args[args.indexOf('--shots') + 1] : null

const CONTACT = 'support@avoca.im'
const YOUTUBE = {
  whatnya9_ko: '모냐구',
  whatnya9_en: 'Whatzat?',
  whatnya9_jp: 'なんなん？',
  whatnya9_es: '¿Y qué es?',
  whynya9: '왜냐구',
  whynya9_en: 'Whyzat?',
  whynya9_jp: 'なんでなん？',
  whynya9_es: '¿Y por qué?',
}
const INSTAGRAM = ['whatnya9', 'whynya9']
const LEGAL = ['/privacy-policy', '/terms', '/delete-account']

const results = []
function check(id, name, ok, detail = '') {
  results.push({ id, ok })
  console.log(`${ok ? 'PASS' : 'FAIL'} ${id} ${name}${detail ? ` — ${detail}` : ''}`)
}

async function get(url, headers = {}) {
  const res = await fetch(url, { redirect: 'follow', headers })
  return { status: res.status, text: await res.text() }
}

const decode = (s) =>
  s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')

const home = await get(`${base}/`)
const html = home.text
const title = decode((html.match(/<title>([^<]*)<\/title>/) || [])[1] || '')

check('H1', '첫 화면 200 · 제목에 렙업', home.status === 200 && title.includes('주식회사 렙업'), `${home.status} 「${title}」`)

const stale = ['COMING SOON', 'The Next Generation Language Education Game', 'The English Battle'].filter((s) =>
  html.includes(s),
)
check('H2', '예전 AVOCA 첫 화면 문구 없음', stale.length === 0, stale.length ? `남음: ${stale.join(', ')}` : '0개')

const mailtos = html.match(/href="mailto:[^"]+"/g) || []
check(
  'H3',
  `문의 메일 ${CONTACT}`,
  mailtos.length > 0 && mailtos.every((m) => m === `href="mailto:${CONTACT}"`),
  `mailto ${mailtos.length}개`,
)

const ytMissing = Object.keys(YOUTUBE).filter((h) => !html.includes(`href="https://www.youtube.com/@${h}"`))
const ytAll = new Set((html.match(/href="https:\/\/www\.youtube\.com\/@[^"]+"/g) || []).map((m) => m.slice(6, -1)))
check(
  'H4',
  '유튜브 채널 링크 8개 (모냐구 4 · 왜냐구 4)',
  ytMissing.length === 0 && ytAll.size === 8,
  ytMissing.length ? `빠짐: ${ytMissing.join(', ')}` : `${ytAll.size}개`,
)

const igMissing = INSTAGRAM.filter((h) => !html.includes(`href="https://www.instagram.com/${h}/"`))
check('H5', '인스타그램 링크 2개', igMissing.length === 0, igMissing.length ? `빠짐: ${igMissing.join(', ')}` : '2개')

const text = decode(html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ')
const needed = ['avoca.im은 주식회사 렙업의 메일 도메인', '그 기술, 모냐구? 끝까지 파 봤습니다', '왜냐구? 끝까지 알려 줄게', 'Levup Co., Ltd.']
const missingText = needed.filter((s) => !text.includes(s))
check('H6', '안내 문구 4개 (메일 도메인 · 두 채널 소개 · 회사명)', missingText.length === 0, missingText.length ? `빠짐: ${missingText.join(' / ')}` : '4개')

const legal = []
let legalOk = true
for (const p of LEGAL) {
  const r = await get(`${base}${p}`)
  const ok = r.status === 200 && r.text.includes('Avoca')
  legalOk &&= ok
  legal.push(`${p} ${r.status}${r.text.includes('Avoca') ? '' : ' (Avoca 없음)'}`)
}
check('H7', 'AVOCA 법적 문서 3개 그대로', legalOk, legal.join(' · '))

if (live) {
  const ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'
  const norm = (s) => s.replace(/？/g, '?').trim()
  const bad = []
  for (const [h, name] of Object.entries(YOUTUBE)) {
    const r = await get(`https://www.youtube.com/@${h}`, { 'User-Agent': ua, Cookie: 'CONSENT=YES+1; SOCS=CAI' })
    const og = decode((r.text.match(/<meta property="og:title" content="([^"]*)"/) || [])[1] || '')
    if (r.status !== 200 || norm(og) !== norm(name)) bad.push(`@${h} ${r.status} 「${og}」≠「${name}」`)
  }
  check('H8', '유튜브 채널 실제 이름 대조 8개', bad.length === 0, bad.length ? bad.join(' · ') : '8/8 일치')
}

if (browser) {
  const dir = process.env.PLAYWRIGHT_PATH
  let pw
  try {
    pw = dir ? await import(pathToFileURL(join(dir, 'index.mjs')).href) : await import('playwright')
  } catch (e) {
    check('B0', 'playwright 불러오기', false, `PLAYWRIGHT_PATH를 지정하세요 (${e.message.split('\n')[0]})`)
  }
  if (pw) {
    const chromium = pw.chromium || pw.default?.chromium
    const b = await chromium.launch()
    if (shotsDir) mkdirSync(shotsDir, { recursive: true })
    const shot = async (page, name) => shotsDir && page.screenshot({ path: join(shotsDir, name), fullPage: true })

    // B1 휴대폰 폭에서 가로로 넘치지 않음
    {
      const page = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
      await page.goto(`${base}/`, { waitUntil: 'networkidle' })
      const m = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        cw: document.documentElement.clientWidth,
        wide: [...document.querySelectorAll('main *')].filter((el) => el.getBoundingClientRect().right > innerWidth + 0.5).length,
      }))
      check('B1', '390px 가로 넘침 없음', m.sw <= m.cw && m.wide === 0, `scrollWidth ${m.sw} / ${m.cw} · 넘친 요소 ${m.wide}`)
      await shot(page, 'home-390.png')
      await page.close()
    }

    // B2 넓은 화면에서 두 채널 카드가 나란히
    {
      const page = await b.newPage({ viewport: { width: 1280, height: 900 } })
      await page.goto(`${base}/`, { waitUntil: 'networkidle' })
      const t = await page.evaluate(() =>
        ['monya', 'waenya'].map((id) => {
          const r = document.getElementById(id)?.getBoundingClientRect()
          return r ? { top: Math.round(r.top), left: Math.round(r.left) } : null
        }),
      )
      const ok = t[0] && t[1] && t[0].top === t[1].top && t[0].left < t[1].left
      check('B2', '1280px 두 카드 나란히', !!ok, JSON.stringify(t))
      await shot(page, 'home-1280.png')
      await page.close()
    }

    // B3 다크 모드에서 바탕이 어두움
    {
      const page = await b.newPage({ viewport: { width: 1280, height: 900 }, colorScheme: 'dark' })
      await page.goto(`${base}/`, { waitUntil: 'networkidle' })
      const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
      const [r, g, bl] = (bg.match(/\d+/g) || []).map(Number)
      check('B3', '다크 모드 바탕 어두움', r + g + bl < 90, bg)
      await shot(page, 'home-1280-dark.png')
      await page.close()
    }
    await b.close()
  }
}

const pass = results.filter((r) => r.ok).length
console.log(`\n통과 ${pass}/${results.length} (${base})`)
process.exit(pass === results.length ? 0 : 1)
