// avoca.im 첫 화면(렙업 안내, 언어 4개) 판정. 기대값은 여기에 따로 적는다 — 페이지 코드(content.ts)를 읽지 않는다.
//
//   node scripts/check-home.mjs [기준 주소]           — H1–H9 내용 · 링크 · 분량 · 법적 문서 · 언어 자동 선택
//   node scripts/check-home.mjs [기준 주소] --live    — + H10 유튜브 채널 실제 이름 대조 (네트워크)
//   PLAYWRIGHT_PATH=<…/node_modules/playwright> node scripts/check-home.mjs [기준 주소] --browser [--shots <폴더>]
//                                                     — + B1–B4 화면 (브라우저)
//
// 기준 주소 기본값 http://localhost:3000. 마지막 줄이 「통과 N/M」, 하나라도 실패면 종료 코드 1.

import { pathToFileURL } from 'node:url'
import { join } from 'node:path'
import { mkdirSync } from 'node:fs'

const args = process.argv.slice(2)
const base = (args.find((a) => /^https?:\/\//.test(a)) || 'http://localhost:3000').replace(/\/$/, '')
const live = args.includes('--live')
const browser = args.includes('--browser')
const shotsDir = args.includes('--shots') ? args[args.indexOf('--shots') + 1] : null

const CONTACT = 'support@avoca.im'

// 언어마다 그 언어 채널만. 글자 수 상한(언어 고르기 · 메일 주소 · 바닥글 뺀 본문)은 「구구절절하지 않게」(2026-12-01) —
// 첫 판 측정값 + 여유 약 20%.
const PAGES = {
  ko: {
    path: '/',
    title: '주식회사 렙업',
    youtube: ['UC8chmsYfCMMjMtOgOChx4Pg', 'UCWhWkKH6_6D4tt8rPBPxwsA'],
    instagram: ['whatnya9', 'whynya9'],
    names: ['모냐구', '왜냐구'],
    maxChars: 160,
  },
  en: {
    path: '/en',
    title: 'Levup Co., Ltd.',
    youtube: ['UCxiFGznu1YKbYZk_GMWeO7Q'],
    instagram: ['whatnya9.en'],
    names: ['Whatzat?'],
    maxChars: 190,
  },
  ja: {
    path: '/ja',
    title: 'Levup Co., Ltd.',
    youtube: ['UClp2VxZN2RgkiPUxMfaMJ9w'],
    instagram: ['whatnya9.jp'],
    names: ['なんなん？'],
    maxChars: 160,
  },
  es: {
    path: '/es',
    title: 'Levup Co., Ltd.',
    youtube: ['UCIcJZuyuJWcmwDJrAnapFxw'],
    instagram: ['whatnya9_es'],
    names: ['¿Y qué es?'],
    maxChars: 200,
  },
}
// 어느 페이지에도 나오면 안 되는 이름(공개 영상이 없는 채널) + 다른 언어 페이지의 채널 이름
const NEVER = ['Whyzat', 'なんでなん', '¿Y por qué?']
const LEGAL = ['/privacy-policy', '/terms', '/delete-account']
const CHANNEL_NAME = {
  UC8chmsYfCMMjMtOgOChx4Pg: '모냐구',
  UCWhWkKH6_6D4tt8rPBPxwsA: '왜냐구',
  UCxiFGznu1YKbYZk_GMWeO7Q: 'Whatzat?',
  UClp2VxZN2RgkiPUxMfaMJ9w: 'なんなん?',
  UCIcJZuyuJWcmwDJrAnapFxw: '¿Y qué es?',
}

const results = []
function check(id, name, ok, detail = '') {
  results.push({ id, ok })
  console.log(`${ok ? 'PASS' : 'FAIL'} ${id} ${name}${detail ? ` — ${detail}` : ''}`)
}

const decode = (s) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
const set = (a) => [...new Set(a)].sort().join(',')

async function get(path, headers = {}, redirect = 'follow') {
  const res = await fetch(`${base}${path}`, { redirect, headers })
  return { status: res.status, headers: res.headers, text: await res.text() }
}

// 페이지 읽기 — 한국어 페이지는 한국어 브라우저로(자동 선택이 다른 언어로 보내지 않게)
const pages = {}
for (const [lang, p] of Object.entries(PAGES)) {
  const r = await get(p.path, { 'Accept-Language': lang })
  const html = r.text
  const body = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<head>[\s\S]*?<\/head>/, '')
  const main = (body.match(/<main[\s\S]*?<\/main>/) || [''])[0]
  const mainText = decode(main.replace(/<a [^>]*href="mailto:[^"]*"[^>]*>[\s\S]*?<\/a>/g, ' ').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim()
  pages[lang] = {
    status: r.status,
    html,
    title: decode((html.match(/<title>([^<]*)<\/title>/) || [])[1] || ''),
    text: decode(body.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' '),
    mainText,
    youtube: (html.match(/href="https:\/\/www\.youtube\.com\/[^"]+"/g) || []).map((m) => m.slice(6, -1)),
    instagram: (html.match(/href="https:\/\/www\.instagram\.com\/[^"]+"/g) || []).map((m) => m.slice(6, -1)),
    mailtos: html.match(/href="mailto:[^"]+"/g) || [],
  }
}

{
  const bad = Object.entries(PAGES).filter(([l, p]) => !(pages[l].status === 200 && pages[l].title.includes(p.title)))
  check(
    'H1',
    '언어 페이지 4개 200 · 제목',
    bad.length === 0,
    Object.keys(PAGES).map((l) => `${l} ${pages[l].status} 「${pages[l].title}」`).join(' · '),
  )
}

{
  const stale = ['COMING SOON', 'The Next Generation Language Education Game', 'The English Battle']
  const found = Object.keys(PAGES).flatMap((l) => stale.filter((s) => pages[l].html.includes(s)).map((s) => `${l}:${s}`))
  check('H2', '예전 AVOCA 첫 화면 문구 없음', found.length === 0, found.length ? found.join(', ') : '0개')
}

{
  const bad = Object.keys(PAGES).filter((l) => !(pages[l].mailtos.length === 1 && pages[l].mailtos[0] === `href="mailto:${CONTACT}"`))
  check('H3', `문의 메일 ${CONTACT} (페이지마다 1개)`, bad.length === 0, bad.length ? `틀림: ${bad.join(', ')}` : '4/4')
}

{
  const bad = Object.entries(PAGES).filter(
    ([l, p]) => set(pages[l].youtube) !== set(p.youtube.map((id) => `https://www.youtube.com/channel/${id}`)),
  )
  check(
    'H4',
    '유튜브 링크 = 그 언어 채널만 (ko 2 · en/ja/es 1)',
    bad.length === 0,
    Object.keys(PAGES).map((l) => `${l} ${pages[l].youtube.length}`).join(' · ') + (bad.length ? ` 틀림: ${bad.map(([l]) => l)}` : ''),
  )
}

{
  const bad = Object.entries(PAGES).filter(
    ([l, p]) => set(pages[l].instagram) !== set(p.instagram.map((h) => `https://www.instagram.com/${h}/`)),
  )
  check(
    'H5',
    '인스타그램 링크 = 그 언어 계정만',
    bad.length === 0,
    Object.keys(PAGES).map((l) => `${l} ${pages[l].instagram.length}`).join(' · ') + (bad.length ? ` 틀림: ${bad.map(([l]) => l)}` : ''),
  )
}

{
  const found = []
  for (const [l, p] of Object.entries(PAGES)) {
    const others = Object.entries(PAGES).filter(([o]) => o !== l).flatMap(([, q]) => q.names)
    for (const n of [...others, ...NEVER]) if (pages[l].text.includes(n)) found.push(`${l}:${n}`)
    for (const n of p.names) if (!pages[l].text.includes(n)) found.push(`${l}:「${n}」없음`)
  }
  check('H6', '다른 언어 채널 이름이 안 보임 · 자기 채널 이름은 보임', found.length === 0, found.length ? found.join(', ') : '4/4')
}

{
  const over = Object.entries(PAGES).filter(([l, p]) => pages[l].mainText.length > p.maxChars)
  check(
    'H7',
    '본문 분량 상한',
    over.length === 0,
    Object.entries(PAGES).map(([l, p]) => `${l} ${pages[l].mainText.length}/${p.maxChars}자`).join(' · '),
  )
}

{
  const legal = []
  let ok = true
  for (const p of LEGAL) {
    const r = await get(p)
    const good = r.status === 200 && r.text.includes('Avoca')
    ok &&= good
    legal.push(`${p} ${r.status}${good ? '' : ' ✗'}`)
  }
  check('H8', 'AVOCA 법적 문서 3개 그대로', ok, legal.join(' · '))
}

{
  // [요청 경로, Accept-Language, 쿠키, 기대 상태, 기대 이동 경로, 기대 쿠키]
  const cases = [
    ['/', null, null, 200, null, null],
    ['/', 'ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7', null, 200, null, null],
    ['/', 'en-US,en;q=0.9', null, 307, '/en', null],
    ['/', 'ja-JP,ja;q=0.9', null, 307, '/ja', null],
    ['/', 'es-MX,es;q=0.9,en;q=0.8', null, 307, '/es', null],
    ['/', 'fr-FR,fr;q=0.9', null, 307, '/en', null],
    ['/', 'en;q=0.5,ko;q=0.9', null, 200, null, null],
    ['/', 'en-US', 'lang=ko', 200, null, null],
    ['/', 'ko-KR', 'lang=ja', 307, '/ja', null],
    ['/?lang=ko', 'en-US', null, 307, '/', 'lang=ko'],
    ['/?lang=es', 'ko-KR', null, 307, '/es', 'lang=es'],
    ['/en', 'ko-KR', null, 200, null, 'lang=en'],
  ]
  const bad = []
  for (const [path, al, cookie, status, to, setCookie] of cases) {
    const h = {}
    if (al) h['Accept-Language'] = al
    if (cookie) h.Cookie = cookie
    const r = await get(path, h, 'manual')
    const loc = r.headers.get('location')
    const locPath = loc ? new URL(loc, base).pathname : null
    const sc = r.headers.get('set-cookie') || ''
    const ok = r.status === status && (to === null || locPath === to) && (setCookie === null || sc.includes(setCookie))
    if (!ok) bad.push(`${path} [${al || '-'}|${cookie || '-'}] → ${r.status} ${locPath || ''} ${sc.split(';')[0]}`)
  }
  check('H9', '언어 자동 선택 · 고른 언어 기억', bad.length === 0, bad.length ? bad.join(' · ') : `${cases.length}/${cases.length}`)
}

if (live) {
  const ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'
  const norm = (s) => s.replace(/？/g, '?').trim()
  const bad = []
  for (const [id, name] of Object.entries(CHANNEL_NAME)) {
    const res = await fetch(`https://www.youtube.com/channel/${id}`, { headers: { 'User-Agent': ua, Cookie: 'CONSENT=YES+1; SOCS=CAI' } })
    const og = decode(((await res.text()).match(/<meta property="og:title" content="([^"]*)"/) || [])[1] || '')
    if (res.status !== 200 || norm(og) !== norm(name)) bad.push(`${id} ${res.status} 「${og}」≠「${name}」`)
  }
  const n = Object.keys(CHANNEL_NAME).length
  check('H10', `유튜브 채널 실제 이름 대조 ${n}개`, bad.length === 0, bad.length ? bad.join(' · ') : `${n}/${n} 일치`)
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

    // B1 휴대폰 폭에서 네 언어 모두 가로로 넘치지 않음
    {
      const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'ko-KR' })
      const bad = []
      for (const [l, p] of Object.entries(PAGES)) {
        const page = await ctx.newPage()
        await page.goto(`${base}${p.path}`, { waitUntil: 'networkidle' })
        const m = await page.evaluate(() => ({
          sw: document.documentElement.scrollWidth,
          cw: document.documentElement.clientWidth,
          wide: [...document.querySelectorAll('body *')].filter((el) => el.getBoundingClientRect().right > innerWidth + 0.5).length,
        }))
        if (!(m.sw <= m.cw && m.wide === 0)) bad.push(`${l} ${m.sw}/${m.cw} 넘침 ${m.wide}`)
        await shot(page, `home-390-${l}.png`)
        await page.close()
      }
      await ctx.close()
      check('B1', '390px 네 언어 가로 넘침 없음', bad.length === 0, bad.length ? bad.join(' · ') : '4/4')
    }

    // B2 넓은 화면 한국어에서 두 채널 카드가 나란히
    {
      const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, locale: 'ko-KR' })
      const page = await ctx.newPage()
      await page.goto(`${base}/`, { waitUntil: 'networkidle' })
      const t = await page.$$eval('main article', (els) => els.map((e) => ({ top: Math.round(e.getBoundingClientRect().top), left: Math.round(e.getBoundingClientRect().left) })))
      const ok = t.length === 2 && t[0].top === t[1].top && t[0].left < t[1].left
      check('B2', '1280px 한국어 두 카드 나란히', ok, JSON.stringify(t))
      await shot(page, 'home-1280-ko.png')
      await page.goto(`${base}/en`, { waitUntil: 'networkidle' })
      await shot(page, 'home-1280-en.png')
      await ctx.close()
    }

    // B3 다크 모드에서 바탕이 어두움
    {
      const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: 'dark', locale: 'ko-KR' })
      const page = await ctx.newPage()
      await page.goto(`${base}/`, { waitUntil: 'networkidle' })
      const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
      const [r, g, bl] = (bg.match(/\d+/g) || []).map(Number)
      check('B3', '다크 모드 바탕 어두움', r + g + bl < 90, bg)
      await shot(page, 'home-1280-ko-dark.png')
      await ctx.close()
    }

    // B4 언어 고르기: 영어 브라우저로 / → /en, 「한국어」 누르면 / 에 머물고 다시 와도 한국어, 「日本語」 누르면 /ja 기억
    {
      const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, locale: 'en-US' })
      const page = await ctx.newPage()
      const steps = []
      await page.goto(`${base}/`, { waitUntil: 'networkidle' })
      steps.push(new URL(page.url()).pathname)
      await Promise.all([page.waitForLoadState('networkidle'), page.click('nav[aria-label="Language"] a[hreflang="ko"]')])
      await page.waitForURL((u) => !u.search.includes('lang='))
      steps.push(new URL(page.url()).pathname)
      await page.goto(`${base}/`, { waitUntil: 'networkidle' })
      steps.push(new URL(page.url()).pathname)
      await Promise.all([page.waitForURL('**/ja'), page.click('nav[aria-label="Language"] a[hreflang="ja"]')])
      await page.goto(`${base}/`, { waitUntil: 'networkidle' })
      steps.push(new URL(page.url()).pathname)
      const want = ['/en', '/', '/', '/ja']
      check('B4', '언어 고르기 · 기억', JSON.stringify(steps) === JSON.stringify(want), `${steps.join(' → ')} (기대 ${want.join(' → ')})`)
      await ctx.close()
    }
    await b.close()
  }
}

const pass = results.filter((r) => r.ok).length
console.log(`\n통과 ${pass}/${results.length} (${base})`)
process.exit(pass === results.length ? 0 : 1)
