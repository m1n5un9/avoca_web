# avoca.im

주식회사 렙업(Levup Co., Ltd.) 안내 페이지. Vercel 배포, `master`에 push하면 https://avoca.im 에 반영된다.

avoca.im은 렙업의 메일 도메인이라(문의 `support@avoca.im`) 메일을 받은 사람이 이 주소를 열어 본다.
첫 화면은 회사 · 채널 · 문의처만 짧게.

| 경로 | 내용 |
|---|---|
| `/` · `/en` · `/ja` · `/es` | 안내 페이지 — 언어마다 그 언어 채널만. 내용은 `src/app/_home/content.ts` 한 곳 |
| `/privacy-policy` · `/terms` · `/delete-account` | AVOCA 앱의 법적 문서 — 앱 스토어에 등록된 주소라 그대로 둔다 |

언어 고르기는 `src/proxy.ts`: `/`에 오면 전에 고른 언어(쿠키 `lang`) → 없으면 브라우저 언어로 보낸다.
한국어 · 언어 정보 없음은 `/` 그대로, 지원하지 않는 언어만 있으면 영어. 페이지 위 언어 버튼으로 고르면 기억한다.

## 실행

```bash
npm install
npm run dev        # http://localhost:3000
npm run build
```

## 판정

```bash
node scripts/check-home.mjs http://localhost:3000            # H1–H9 내용 · 링크 · 분량 · 법적 문서 · 언어 자동 선택
node scripts/check-home.mjs https://avoca.im --live          # + H10 유튜브 채널 실제 이름 대조
PLAYWRIGHT_PATH=<…/node_modules/playwright> \
  node scripts/check-home.mjs http://localhost:3000 --browser --shots shots/   # + B1–B4 화면 · 언어 버튼
```

마지막 줄 「통과 N/M」, 하나라도 실패면 종료 코드 1.
