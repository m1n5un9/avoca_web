import { NextResponse, type NextRequest } from 'next/server'

// 첫 화면 언어 고르기.
// - /en · /ja · /es 에 오면 그 언어를 쿠키로 기억한다.
// - /?lang=xx 는 언어 고르기에서 직접 고른 것 → 쿠키에 남기고 그 언어 주소로.
// - / 는 쿠키(전에 고른 언어) → 없으면 브라우저 언어(Accept-Language) 순서로. 한국어 · 언어 정보 없음(검색 로봇 등)은 / 그대로,
//   지원하지 않는 언어만 있으면 영어.

const LANGS = ['ko', 'en', 'ja', 'es'] as const
type Lang = (typeof LANGS)[number]
const COOKIE = 'lang'
const ONE_YEAR = 60 * 60 * 24 * 365

const isLang = (v: string | null | undefined): v is Lang => !!v && (LANGS as readonly string[]).includes(v)
const pathOf = (l: Lang) => (l === 'ko' ? '/' : `/${l}`)

function fromAcceptLanguage(header: string | null): Lang | null {
  if (!header) return null
  const prefs = header
    .split(',')
    .map((part) => {
      const [tag, ...params] = part.trim().split(';')
      const q = params.map((p) => p.trim()).find((p) => p.startsWith('q='))
      return { base: tag.trim().toLowerCase().split('-')[0], q: q ? Number(q.slice(2)) : 1 }
    })
    .filter((p) => p.base && p.base !== '*' && Number.isFinite(p.q) && p.q > 0)
    .sort((a, b) => b.q - a.q)
  if (prefs.length === 0) return null
  return prefs.map((p) => p.base).find(isLang) ?? 'en'
}

function remember(res: NextResponse, lang: Lang) {
  res.cookies.set(COOKIE, lang, { path: '/', maxAge: ONE_YEAR, sameSite: 'lax' })
  return res
}

export function proxy(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl

  if (pathname !== '/') {
    const lang = pathname.slice(1)
    const res = NextResponse.next()
    return isLang(lang) && req.cookies.get(COOKIE)?.value !== lang ? remember(res, lang) : res
  }

  const picked = searchParams.get('lang')
  if (isLang(picked)) {
    return remember(NextResponse.redirect(new URL(pathOf(picked), req.url), 307), picked)
  }

  const saved = req.cookies.get(COOKIE)?.value
  const lang = isLang(saved) ? saved : fromAcceptLanguage(req.headers.get('accept-language'))
  if (lang && lang !== 'ko') {
    return NextResponse.redirect(new URL(pathOf(lang), req.url), 307)
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/', '/en', '/ja', '/es'],
}
