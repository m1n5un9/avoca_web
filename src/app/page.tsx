import type { Metadata, Viewport } from 'next'
import styles from './page.module.css'

// avoca.im은 지금 주식회사 렙업의 메일 도메인이다(모냐구 · 왜냐구 채널 연락처 support@avoca.im).
// 메일을 받은 사람이 이 주소를 열어 보므로, 첫 화면은 회사와 두 채널 안내 + 문의처다.
// AVOCA 앱의 법적 문서(/privacy-policy · /terms · /delete-account)는 그대로 둔다.

const CONTACT = 'support@avoca.im'

export const metadata: Metadata = {
  title: '주식회사 렙업 — 모냐구 · 왜냐구',
  description:
    '주식회사 렙업(Levup Co., Ltd.)은 유튜브 지식 채널 모냐구와 왜냐구를 만듭니다. 문의 support@avoca.im',
  openGraph: {
    title: '주식회사 렙업 — 모냐구 · 왜냐구',
    description: '궁금한 걸 끝까지 파고들어 그림으로 풀어 주는 지식 채널, 모냐구와 왜냐구를 만듭니다.',
    url: 'https://avoca.im',
    siteName: '주식회사 렙업',
    locale: 'ko_KR',
    type: 'website',
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FFFFFF' },
    { media: '(prefers-color-scheme: dark)', color: '#0A0D14' },
  ],
}

type LangChannel = { label: string; name: string; handle: string; lang: string }

type Channel = {
  id: 'monya' | 'waenya'
  name: string
  kind: string
  question: string
  tagline: string
  about: string
  youtube: LangChannel[]
  instagram: string
}

// 채널 이름 · 핸들은 실제 유튜브 채널에서 확인한 값(2026-12-01).
// 소개 문구는 각 채널이 쓰는 것 — 모냐구는 유튜브 소개, 왜냐구는 인스타그램 소개.
const CHANNELS: Channel[] = [
  {
    id: 'monya',
    name: '모냐구',
    kind: '지식 채널',
    question: '그게 뭔지',
    tagline: '그 기술, 모냐구? 끝까지 파 봤습니다',
    about:
      '뉴스에서 들었는데 정체는 모르는 기술, 매일 보면서도 이름도 몰랐던 장치 — 원문까지 확인하고, 처음 보는 분도 따라올 수 있게 그림으로 풀어 드립니다.',
    youtube: [
      { label: '한국어', name: '모냐구', handle: 'whatnya9_ko', lang: 'ko' },
      { label: 'English', name: 'Whatzat?', handle: 'whatnya9_en', lang: 'en' },
      { label: '日本語', name: 'なんなん？', handle: 'whatnya9_jp', lang: 'ja' },
      { label: 'Español', name: '¿Y qué es?', handle: 'whatnya9_es', lang: 'es' },
    ],
    instagram: 'whatnya9',
  },
  {
    id: 'waenya',
    name: '왜냐구',
    kind: '원리 채널',
    question: '왜 그런지',
    tagline: '왜냐구? 끝까지 알려 줄게',
    about: '당연하다고 넘긴 것들, 왜 그런지 그림 한 장으로 납득하기.',
    youtube: [
      { label: '한국어', name: '왜냐구', handle: 'whynya9', lang: 'ko' },
      { label: 'English', name: 'Whyzat?', handle: 'whynya9_en', lang: 'en' },
      { label: '日本語', name: 'なんでなん？', handle: 'whynya9_jp', lang: 'ja' },
      { label: 'Español', name: '¿Y por qué?', handle: 'whynya9_es', lang: 'es' },
    ],
    instagram: 'whynya9',
  },
]

const JA_GLYPHS = [
  ...new Set(
    CHANNELS.flatMap((c) => c.youtube.filter((y) => y.lang === 'ja').flatMap((y) => [y.name, y.label])).join(''),
  ),
].join('')

/* 로고 — 채널 로고 SVG의 획을 그대로 옮김(굵기 24, 둥근 끝). 글자색은 currentColor, 강조색만 채널색. */

function Emblem({ id }: { id: Channel['id'] }) {
  if (id === 'monya') {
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

function Wordmark({ id, title }: { id: Channel['id']; title: string }) {
  if (id === 'monya') {
    return (
      <svg viewBox="-12 -12 776 296" role="img" aria-label={title} className={styles.wordmark}>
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
  return (
    <svg viewBox="-12 -12 920 296" role="img" aria-label={title} className={styles.wordmark}>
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

// 외국어 채널명은 마지막 물음표가 강조색(채널 패밀리 시트).
function ChannelName({ name }: { name: string }) {
  const last = name.slice(-1)
  if (last === '?' || last === '？') {
    return (
      <>
        {name.slice(0, -1)}
        <span className={styles.accentText}>{last}</span>
      </>
    )
  }
  return <>{name}</>
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={styles.arrow}>
      <path d="M5 11 L11 5 M6 5 H11 V10" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ChannelCard({ channel }: { channel: Channel }) {
  return (
    <article id={channel.id} className={`${styles.card} ${channel.id === 'monya' ? styles.monya : styles.waenya}`}>
      <header className={styles.cardHead}>
        <div className={styles.emblem}>
          <Emblem id={channel.id} />
        </div>
        <div className={styles.cardTitle}>
          <Wordmark id={channel.id} title={channel.name} />
          <p className={styles.kind}>
            {channel.kind} <span aria-hidden="true">·</span> {channel.question}
          </p>
        </div>
      </header>

      <p className={styles.tagline}>{channel.tagline}</p>
      <p className={styles.about}>{channel.about}</p>

      <h3 className={styles.listTitle}>유튜브</h3>
      <ul className={styles.langList}>
        {channel.youtube.map((c) => (
          <li key={c.handle}>
            <a
              className={styles.langRow}
              href={`https://www.youtube.com/@${c.handle}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${c.name} — ${c.label} 유튜브 채널 (새 창)`}
            >
              <span className={styles.langLabel} lang={c.lang}>
                {c.label}
              </span>
              <span className={styles.langMain}>
                <span className={styles.langName} lang={c.lang}>
                  <ChannelName name={c.name} />
                </span>
                <span className={styles.langHandle}>@{c.handle}</span>
              </span>
              <ArrowIcon />
            </a>
          </li>
        ))}
      </ul>

      <a
        className={styles.insta}
        href={`https://www.instagram.com/${channel.instagram}/`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${channel.name} 인스타그램 @${channel.instagram} (새 창)`}
      >
        <span className={styles.langLabel}>인스타그램</span>
        <span className={styles.langHandle}>@{channel.instagram}</span>
        <ArrowIcon />
      </a>
    </article>
  )
}

export default function Home() {
  return (
    <div className={styles.page}>
      {/* React 19가 <head>로 올려 준다 */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;600;700&display=swap"
        precedence="default"
      />
      {/* 일본어 채널명 · 언어 이름에 쓰는 글자만 받는다(KR 글꼴엔 가나가 없음) */}
      <link
        rel="stylesheet"
        href={`https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+JP:wght@400;600&text=${encodeURIComponent(JA_GLYPHS)}&display=swap`}
        precedence="default"
      />

      <header className={styles.topbar}>
        <div className={styles.inner}>
          <a href="#top" className={styles.brand}>
            주식회사 렙업
          </a>
          <nav aria-label="바로가기" className={styles.nav}>
            <a href="#monya">모냐구</a>
            <a href="#waenya">왜냐구</a>
            <a href="#contact" className={styles.navContact}>
              문의
            </a>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className={styles.hero}>
          <div className={styles.inner}>
            <p className={styles.eyebrow}>Levup Co., Ltd.</p>
            <h1 className={styles.heroTitle}>
              궁금한 걸 끝까지 파고드는
              <br />
              지식 채널을 만듭니다
            </h1>
            <p className={styles.lead}>
              주식회사 렙업은 유튜브 지식 채널 <strong>모냐구</strong>와 <strong>왜냐구</strong>를 만들고
              운영합니다. 한국어로 만든 영상을 영어 · 일본어 · 스페인어 채널에도 함께 올립니다.
            </p>
            <p className={styles.leadEn} lang="en">
              Levup Co., Ltd. makes the explainer channels Whatzat? and Whyzat? — in Korean, English, Japanese and
              Spanish.
            </p>

            <aside className={styles.notice} aria-labelledby="notice-title">
              <h2 id="notice-title" className={styles.noticeTitle}>
                avoca.im 주소로 메일을 받으셨나요?
              </h2>
              <p>
                avoca.im은 주식회사 렙업의 메일 도메인입니다. 렙업과 모냐구 · 왜냐구 채널은 avoca.im 주소로
                연락드립니다.
              </p>
            </aside>
          </div>
        </section>

        <section className={styles.channels} aria-label="채널">
          <div className={`${styles.inner} ${styles.cardGrid}`}>
            {CHANNELS.map((c) => (
              <ChannelCard key={c.id} channel={c} />
            ))}
          </div>
        </section>

        <section id="contact" className={styles.contact} aria-labelledby="contact-title">
          <div className={styles.inner}>
            <h2 id="contact-title" className={styles.sectionTitle}>
              문의
            </h2>
            <p className={styles.contactText}>
              광고 · 협업 · 제휴 제안이나 영상에 대한 의견은 메일로 보내 주세요.
            </p>
            <a className={styles.mail} href={`mailto:${CONTACT}`}>
              {CONTACT}
            </a>
            <p className={styles.contactEn} lang="en">
              For business inquiries, please email {CONTACT}.
            </p>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.inner}>
          <p>주식회사 렙업 · Levup Co., Ltd.</p>
          <p>© 2026 Levup Co., Ltd. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
