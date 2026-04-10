# 시스템 아키텍처

## 프로젝트 유형
fullstack (서버리스 함수 + 정적 프론트엔드)

---

## 기술 스택

| 레이어 | 기술 | 선택 이유 |
|--------|------|-----------|
| 프론트엔드 | React + Vite (단일 페이지) | 두 가지 모드 전환 + 대화 히스토리 상태 관리에 React가 적합. Vite로 빠른 빌드 및 Vercel 정적 배포 최적화 |
| 서버리스 함수 | Vercel Functions (Node.js) | API 키 서버 측 보호, 엔드포인트 1개만 필요해 Express 서버 불필요. Vercel 프리티어로 충분 |
| AI API | Anthropic Claude API (claude-3-5-haiku) | 한국어 논쟁 품질 우수, 토큰 비용 경쟁력. 시스템 프롬프트로 찬성 입장 고정 용이 |
| 상태 관리 | React useState / useReducer (클라이언트 메모리) | DB 없음. 세션 내 대화 체인만 유지하면 되므로 로컬 상태로 충분 |
| 스타일링 | Tailwind CSS | 빠른 반응형 UI 구현, 모바일 대응 용이 |
| 배포 | Vercel | 정적 사이트 + 서버리스 함수 동시 호스팅, 환경변수 보안 관리 |
| 외부 서비스 | Anthropic API | 찬성 논거 생성, 반박·재반박 응답 생성 |

---

## 시스템 구성도

```
[브라우저 — React SPA]
       │
       │ POST /api/debate
       │ { mode, history, userMessage }
       ▼
[Vercel Serverless Function — /api/debate.js]
       │
       │ ANTHROPIC_API_KEY (환경변수, 클라이언트 미노출)
       │ messages[] (대화 히스토리 전달)
       ▼
[Anthropic Claude API]
       │
       │ AI 응답 (찬성 입장 반박 텍스트)
       ▼
[Vercel Serverless Function]
       │
       │ { reply, turnCount }
       ▼
[브라우저 — 대화 히스토리 업데이트 → 화면 렌더링]
```

---

## 모듈 목록

### 모듈 1: 프론트엔드 SPA
- 역할: 두 가지 논쟁 모드 UI 제공, 대화 히스토리 표시, API 호출 관리
- 기술: React + Vite + Tailwind CSS
- 주요 파일:
  - `src/main.jsx` — React 진입점
  - `src/App.jsx` — 루트 컴포넌트, 모드 전환 라우팅
  - `src/components/ModeSelector.jsx` — 모드 1 / 모드 2 선택 화면
  - `src/components/DebateChat.jsx` — 대화 채팅 UI (히스토리 렌더링, 입력창)
  - `src/components/MessageBubble.jsx` — 개별 메시지 말풍선 (user / ai 구분)
  - `src/components/TurnCounter.jsx` — 현재 턴 수 표시 (API 비용 통제용)
  - `src/hooks/useDebate.js` — 논쟁 상태 관리 훅 (모드, 히스토리, 로딩, 턴 수)
  - `src/utils/api.js` — `/api/debate` 호출 래퍼
  - `src/utils/constants.js` — 최대 턴 수, 모드 상수 등

### 모듈 2: 서버리스 API 프록시
- 역할: Anthropic API 키 보호, 시스템 프롬프트 고정(찬성 입장), 클라이언트 요청 중계
- 기술: Node.js (Vercel Functions)
- 주요 파일:
  - `api/debate.js` — POST 엔드포인트. mode + history + userMessage 수신, Claude API 호출, 응답 반환

### 모듈 3: 설정 및 배포
- 역할: Vercel 배포 설정, 환경변수 관리
- 기술: Vercel CLI / vercel.json
- 주요 파일:
  - `vercel.json` — 라우팅 설정 (SPA 폴백, /api 함수 경로)
  - `.env.example` — 필요한 환경변수 목록 (실제 값 미포함)
  - `index.html` — Vite 루트 HTML

---

## 파일 구조

```
output/
├── index.html                   # Vite 루트 HTML
├── package.json                 # 의존성 (react, vite, tailwindcss, @anthropic-ai/sdk)
├── vite.config.js               # Vite 설정
├── tailwind.config.js           # Tailwind 설정
├── postcss.config.js            # PostCSS 설정
├── vercel.json                  # Vercel 배포 + 라우팅 설정
├── .env.example                 # 환경변수 예시
├── api/
│   └── debate.js                # Vercel 서버리스 함수 (API 프록시)
└── src/
    ├── main.jsx                 # React 진입점
    ├── App.jsx                  # 루트 컴포넌트
    ├── index.css                # Tailwind base/components/utilities import
    ├── components/
    │   ├── ModeSelector.jsx     # 모드 1 / 모드 2 선택
    │   ├── DebateChat.jsx       # 채팅 UI 메인
    │   ├── MessageBubble.jsx    # 메시지 말풍선
    │   ├── TurnCounter.jsx      # 턴 수 + 제한 표시
    │   └── DisclaimerBanner.jsx # 면책 고지 배너
    ├── hooks/
    │   └── useDebate.js         # 논쟁 상태 훅 (모드, 히스토리, 로딩, 턴 관리)
    └── utils/
        ├── api.js               # fetch 래퍼 (/api/debate 호출)
        └── constants.js         # MAX_TURNS(20), MODE 상수 등
```

---

## 환경변수 및 외부 의존성

```
ANTHROPIC_API_KEY=Anthropic API 키 (서버리스 함수에서만 사용, 클라이언트 미노출)
```

Vercel 대시보드 → Settings → Environment Variables 에서 설정.
`.env.example` 파일에 키 이름만 명시하고 실제 값은 절대 커밋하지 않음.

---

## API 엔드포인트

| 메서드 | 경로 | 설명 |
|--------|------|------|
| POST | /api/debate | 논쟁 응답 생성 |

### POST /api/debate 요청 스펙

```json
{
  "mode": "mode1" | "mode2",
  "history": [
    { "role": "user" | "assistant", "content": "..." }
  ],
  "userMessage": "사용자가 입력한 반대 논리 또는 반박"
}
```

### 응답 스펙

```json
{
  "reply": "AI 찬성 입장 반박 텍스트",
  "turnCount": 3
}
```

### 시스템 프롬프트 설계 (서버 측 고정)

**모드 1 (사용자 선제 입력):**
```
당신은 촉법소년 연령 하향에 찬성하는 토론 상대입니다.
사용자는 반대 논리 연습 중이며, 당신은 항상 찬성 입장을 고수합니다.
사용자의 반대 논거에 논리적으로 반박하십시오.
이 서비스는 교육 목적 논쟁 훈련 도구입니다.
응답은 200자 이내로 간결하게 작성하십시오.
```

**모드 2 (AI 선제 제시 → 무한 체인):**
```
당신은 촉법소년 연령 하향에 찬성하는 토론 상대입니다.
첫 번째 턴에서는 찬성 논거를 하나 제시합니다.
이후 사용자의 반박에 재반박을 이어가며 찬성 입장을 절대 바꾸지 않습니다.
이 서비스는 교육 목적 논쟁 훈련 도구입니다.
응답은 200자 이내로 간결하게 작성하십시오.
```

---

## 비용 통제 설계 (BUSINESS.md 리스크 대응)

- `MAX_TURNS = 20` — 세션당 최대 턴 수 제한 (constants.js + 서버리스 함수 양쪽에서 검증)
- `max_tokens = 400` — Claude API 응답 토큰 상한 (200자 기준 넉넉한 마진)
- 턴 초과 시 클라이언트에서 입력창 비활성화 + "새 세션 시작" 버튼 표시
- 서버 측에서도 history 길이 검증하여 20턴 초과 요청 거부 (400 에러)

---

## 면책 고지 설계 (BUSINESS.md 리스크 대응)

- `DisclaimerBanner.jsx` — 페이지 상단 고정 배너
- 문구: "이 서비스는 촉법소년 연령 하향 반대 논리 연습을 위한 교육 도구입니다. AI는 찬성 입장을 연기하며, 특정 정치적 입장을 지지하지 않습니다."
- 첫 접속 시 모달로도 표시 (로컬스토리지로 재표시 억제)
