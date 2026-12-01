import type { Metadata, Viewport } from 'next'
import styles from './home.module.css'
import { COPY, CONTACT, LANGS, LANG_LABEL, LANG_PATH, type Brand, type Channel, type Lang } from './content'

// avoca.im은 주식회사 렙업의 메일 도메인이라 메일을 받은 사람이 이 주소를 열어 본다.
// 첫 화면은 회사 · 채널 · 문의처만 짧게. AVOCA 앱의 법적 문서(/privacy-policy · /terms · /delete-account)는 그대로 둔다.

export function metadataFor(lang: Lang): Metadata {
  const c = COPY[lang]
  return {
    metadataBase: new URL('https://avoca.im'),
    title: c.title,
    description: c.description,
    alternates: {
      canonical: LANG_PATH[lang],
      languages: { ...Object.fromEntries(LANGS.map((l) => [l, LANG_PATH[l]])), 'x-default': '/' },
    },
    openGraph: { title: c.title, description: c.description, url: LANG_PATH[lang], siteName: 'Levup Co., Ltd.', type: 'website' },
  }
}

export const VIEWPORT: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FFFFFF' },
    { media: '(prefers-color-scheme: dark)', color: '#0A0D14' },
  ],
}

/* 엠블럼 — 채널 로고 SVG의 획을 그대로 옮김(굵기 24, 둥근 끝). 모든 언어 공통. */
function Emblem({ brand }: { brand: Brand }) {
  if (brand === 'monya') {
    return (
      <svg viewBox="-12 -12 184 296" aria-hidden="true" className={styles.emblemSvg}>
        <g fill="none" stroke="currentColor" strokeWidth={24} strokeLinecap="round" strokeLinejoin="round">
          <path d="M 24 16 H 136 V 128 H 24 Z" className={styles.accentStroke} />
          <path d="M 80 176 L 80 256" />
          <path d="M 0 256 L 160 256" />
        </g>
      </svg>
    )
  }
  return (
    <svg viewBox="-12 -12 328 296" aria-hidden="true" className={styles.emblemSvg}>
      <g fill="none" stroke="currentColor" strokeWidth={24} strokeLinecap="round" strokeLinejoin="round">
        <circle cx={80} cy={72} r={60} className={styles.accentStroke} />
        <path d="M 80 176 L 80 256" />
        <path d="M 0 256 L 160 256" />
        <path d="M 224 16 L 224 256" />
        <path d="M 224 136 L 256 136" />
        <path d="M 304 0 L 304 272" />
      </g>
    </svg>
  )
}

/* 채널 이름 — 한국어는 로고 획 그대로, 외국어는 글자(마지막 물음표만 강조색, 채널 패밀리 시트). */
function Wordmark({ channel }: { channel: Channel }) {
  if (channel.name === '모냐구') {
    return (
      <svg viewBox="-12 -12 776 296" role="img" aria-label="모냐구" className={styles.wordmark}>
        <g fill="none" stroke="currentColor" strokeWidth={24} strokeLinecap="round" strokeLinejoin="round">
          <path d="M 24 16 H 136 V 128 H 24 Z" className={styles.accentStroke} />
          <path d="M 80 176 L 80 256" />
          <path d="M 0 256 L 160 256" />
          <path d="M 232 32 L 232 240 L 360 240" />
          <path d="M 424 0 L 424 272" />
          <path d="M 424 96 L 472 96" />
          <path d="M 424 176 L 472 176" />
          <path d="M 560 32 L 736 32 L 736 128" />
          <path d="M 544 192 L 752 192" />
          <path d="M 648 192 L 648 272" />
        </g>
      </svg>
    )
  }
  if (channel.name === '왜냐구') {
    return (
      <svg viewBox="-12 -12 920 296" role="img" aria-label="왜냐구" className={styles.wordmark}>
        <g fill="none" stroke="currentColor" strokeWidth={24} strokeLinecap="round" strokeLinejoin="round">
          <circle cx={80} cy={72} r={60} className={styles.accentStroke} />
          <path d="M 80 176 L 80 256" />
          <path d="M 0 256 L 160 256" />
          <path d="M 224 16 L 224 256" />
          <path d="M 224 136 L 256 136" />
          <path d="M 304 0 L 304 272" />
          <path d="M 376 32 L 376 240 L 504 240" />
          <path d="M 568 0 L 568 272" />
          <path d="M 568 96 L 616 96" />
          <path d="M 568 176 L 616 176" />
          <path d="M 704 32 L 880 32 L 880 128" />
          <path d="M 688 192 L 896 192" />
          <path d="M 792 192 L 792 272" />
        </g>
      </svg>
    )
  }
  const last = channel.name.slice(-1)
  const q = last === '?' || last === '？'
  return (
    <span className={styles.wordmarkText}>
      {q ? channel.name.slice(0, -1) : channel.name}
      {q && <span className={styles.accentText}>{last}</span>}
    </span>
  )
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={styles.arrow}>
      <path d="M5 11 L11 5 M6 5 H11 V10" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ChannelCard({ channel, lang }: { channel: Channel; lang: Lang }) {
  const c = COPY[lang]
  return (
    <article className={`${styles.card} ${channel.brand === 'monya' ? styles.monya : styles.waenya}`}>
      <div className={styles.cardHead}>
        <div className={styles.emblem}>
          <Emblem brand={channel.brand} />
        </div>
        <Wordmark channel={channel} />
      </div>
      <p className={styles.tagline}>{channel.tagline}</p>
      <div className={styles.links}>
        <a href={channel.youtube} target="_blank" rel="noopener noreferrer">
          {c.youtube} <ArrowIcon />
        </a>
        <a href={channel.instagram} target="_blank" rel="noopener noreferrer">
          {c.instagram} <ArrowIcon />
        </a>
      </div>
    </article>
  )
}

// 언어 고르기 — 프록시(src/proxy.ts)가 고른 언어를 쿠키로 기억한다. 한국어는 /?lang=ko 로 골랐다는 표시를 남긴다.
// 미리 받기(prefetch)가 쿠키보다 먼저 가지 않도록 Link가 아닌 <a>.
function LangSwitch({ lang }: { lang: Lang }) {
  return (
    <nav className={styles.langSwitch} aria-label="Language">
      {LANGS.map((l) => (
        <a
          key={l}
          href={l === 'ko' ? '/?lang=ko' : LANG_PATH[l]}
          hrefLang={l}
          lang={l}
          aria-current={l === lang ? 'page' : undefined}
          className={l === lang ? styles.langActive : undefined}
        >
          {LANG_LABEL[l]}
        </a>
      ))}
    </nav>
  )
}

export function Home({ lang }: { lang: Lang }) {
  const c = COPY[lang]
  return (
    <div className={styles.page} lang={lang}>
      {/* React 19가 <head>로 올려 준다 */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link
        rel="stylesheet"
        href={
          lang === 'ja'
            ? 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+JP:wght@400;600;700&display=swap'
            : 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;600;700&display=swap'
        }
        precedence="default"
      />

      <div className={styles.topbar}>
        <LangSwitch lang={lang} />
      </div>

      <main className={styles.main}>
        <header className={styles.hero}>
          {c.eyebrow && <p className={styles.eyebrow}>{c.eyebrow}</p>}
          <h1 className={styles.title}>{c.heading}</h1>
          <p className={styles.lead}>{c.lead}</p>
        </header>

        <section className={`${styles.cardGrid} ${c.channels.length === 1 ? styles.single : ''}`} aria-label={c.youtube}>
          {c.channels.map((ch) => (
            <ChannelCard key={ch.name} channel={ch} lang={lang} />
          ))}
        </section>

        <section className={styles.contact} aria-labelledby="contact-title">
          <h2 id="contact-title" className={styles.contactTitle}>
            {c.contact}
          </h2>
          <a className={styles.mail} href={`mailto:${CONTACT}`}>
            {CONTACT}
          </a>
          <p className={styles.note}>{c.note}</p>
        </section>
      </main>

      <footer className={styles.footer}>
        <p>© 2026 Levup Co., Ltd.</p>
      </footer>
    </div>
  )
}
