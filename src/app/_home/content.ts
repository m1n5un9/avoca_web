// 언어별 첫 화면 내용. 언어마다 그 언어 채널만 보여 준다(다른 언어 채널은 함께 늘어놓지 않음). 왜냐구는 한국어에만.
// 채널 이름 · 주소는 실제 유튜브 채널에서 확인한 값, 한 줄 소개는 각 채널이 쓰는 소개 첫 줄.

export const LANGS = ['ko', 'en', 'ja', 'es'] as const
export type Lang = (typeof LANGS)[number]

export const LANG_PATH: Record<Lang, string> = { ko: '/', en: '/en', ja: '/ja', es: '/es' }
export const LANG_LABEL: Record<Lang, string> = { ko: '한국어', en: 'English', ja: '日本語', es: 'Español' }

export const CONTACT = 'support@avoca.im'

export type Brand = 'monya' | 'waenya'

export type Channel = {
  brand: Brand
  name: string
  tagline: string
  youtube: string
  instagram: string
}

type Copy = {
  title: string
  description: string
  eyebrow?: string
  heading: string
  lead: string
  youtube: string
  instagram: string
  contact: string
  note: string
  channels: Channel[]
}

const yt = (id: string) => `https://www.youtube.com/channel/${id}`
const ig = (handle: string) => `https://www.instagram.com/${handle}/`

export const COPY: Record<Lang, Copy> = {
  ko: {
    title: '주식회사 렙업 — 모냐구 · 왜냐구',
    description: '주식회사 렙업은 지식 채널 모냐구와 왜냐구를 만듭니다. 문의 support@avoca.im',
    eyebrow: 'Levup Co., Ltd.',
    heading: '주식회사 렙업',
    lead: '지식 채널 모냐구와 왜냐구를 만듭니다.',
    youtube: '유튜브',
    instagram: '인스타그램',
    contact: '문의',
    note: 'avoca.im은 주식회사 렙업의 메일 도메인입니다.',
    channels: [
      {
        brand: 'monya',
        name: '모냐구',
        tagline: '그 기술, 모냐구? 끝까지 파 봤습니다',
        youtube: yt('UC8chmsYfCMMjMtOgOChx4Pg'),
        instagram: ig('whatnya9'),
      },
      {
        brand: 'waenya',
        name: '왜냐구',
        tagline: '왜냐구? 끝까지 알려 줄게',
        youtube: yt('UCWhWkKH6_6D4tt8rPBPxwsA'),
        instagram: ig('whynya9'),
      },
    ],
  },
  en: {
    title: 'Levup Co., Ltd. — Whatzat?',
    description: 'Levup Co., Ltd. makes the YouTube channel Whatzat? Contact: support@avoca.im',
    heading: 'Levup Co., Ltd.',
    lead: 'We make the YouTube channel Whatzat?',
    youtube: 'YouTube',
    instagram: 'Instagram',
    contact: 'Contact',
    note: 'avoca.im is the email domain of Levup Co., Ltd.',
    channels: [
      {
        brand: 'monya',
        name: 'Whatzat?',
        tagline: 'Whatzat? We dig deep',
        youtube: yt('UCxiFGznu1YKbYZk_GMWeO7Q'),
        instagram: ig('whatnya9.en'),
      },
    ],
  },
  ja: {
    title: 'Levup Co., Ltd. — なんなん？',
    description: 'YouTubeチャンネル「なんなん？」を制作しています。お問い合わせ: support@avoca.im',
    heading: 'Levup Co., Ltd.',
    lead: 'YouTubeチャンネル「なんなん？」を制作しています。',
    youtube: 'YouTube',
    instagram: 'Instagram',
    contact: 'お問い合わせ',
    note: 'avoca.im は Levup Co., Ltd. のメールドメインです。',
    channels: [
      {
        brand: 'monya',
        name: 'なんなん？',
        tagline: 'なんなん？最後まで掘り下げます',
        youtube: yt('UClp2VxZN2RgkiPUxMfaMJ9w'),
        instagram: ig('whatnya9.jp'),
      },
    ],
  },
  es: {
    title: 'Levup Co., Ltd. — ¿Y qué es?',
    description: 'Creamos el canal de YouTube ¿Y qué es? Contacto: support@avoca.im',
    heading: 'Levup Co., Ltd.',
    lead: 'Creamos el canal de YouTube ¿Y qué es?',
    youtube: 'YouTube',
    instagram: 'Instagram',
    contact: 'Contacto',
    note: 'avoca.im es el dominio de correo de Levup Co., Ltd.',
    channels: [
      {
        brand: 'monya',
        name: '¿Y qué es?',
        tagline: '¿Y qué es? A fondo',
        youtube: yt('UCIcJZuyuJWcmwDJrAnapFxw'),
        instagram: ig('whatnya9_es'),
      },
    ],
  },
}
