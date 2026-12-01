# avoca.im

주식회사 렙업(Levup Co., Ltd.) 안내 페이지. Vercel 배포, `master`에 push하면 https://avoca.im 에 반영된다.

avoca.im은 지금 렙업의 **메일 도메인**이다 — 모냐구 · 왜냐구 채널의 연락처가 `support@avoca.im`이라,
메일을 받은 사람이 이 주소를 열어 본다. 그래서 첫 화면은 회사 · 두 채널 안내 + 문의처다(2026-12-01).

| 경로 | 내용 |
|---|---|
| `/` | 렙업 · 모냐구 · 왜냐구 안내 (`src/app/page.tsx`, `page.module.css`) |
| `/privacy-policy` · `/terms` · `/delete-account` | AVOCA 앱의 법적 문서 — 앱 스토어에 등록된 주소라 그대로 둔다 |

채널 이름 · 핸들 · 소개 문구는 `src/app/page.tsx`의 `CHANNELS` 한 곳에 있다.

## 실행

```bash
npm install
npm run dev        # http://localhost:3000
npm run build
```

## 판정

```bash
node scripts/check-home.mjs http://localhost:3000            # H1–H7 내용 · 링크 · 법적 문서 그대로
node scripts/check-home.mjs https://avoca.im --live          # + H8 유튜브 채널 실제 이름 대조
PLAYWRIGHT_PATH=<…/node_modules/playwright> \
  node scripts/check-home.mjs http://localhost:3000 --browser --shots shots/   # + B1–B3 화면(390px 넘침 · 1280px 두 카드 · 다크 모드)
```

마지막 줄 「통과 N/M」, 하나라도 실패면 종료 코드 1.
