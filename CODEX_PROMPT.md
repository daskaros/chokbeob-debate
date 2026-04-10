# Codex 구현 요청

당신은 풀스택 개발자입니다. 아래 설계대로 코드를 구현하세요.

## 구현 규칙
- 주석 처리된 미완성 코드, TODO만 남긴 코드 금지. 모든 코드는 실제 작동해야 합니다.
- AI slop 금지: 보라색/파란색 그라데이션, 흰색 카드 격자 레이아웃, Inter/Roboto 기본 폰트, 히어로→기능→팀→CTA 뻔한 순서
- 프로젝트 유형: fullstack (서버리스 함수 + 정적 프론트엔드)

## 아키텍처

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
       │ { reply, evaluation, turnCount }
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
  - `src/components/EvaluationCard.jsx` — 논거 품질 평가 카드 (별점 + 강점 + 보완점, 접기/펼치기)
  - `src/components/TurnCounter.jsx` — 현재 턴 수 표시 + 프로그레스 바 (API 비용 통제용)
  - `src/components/DisclaimerBanner.jsx` — 면책 고지 배너 (상단 고정)
  - `src/components/DisclaimerModal.jsx` — 최초 접속 면책 모달
  - `src/hooks/useDebate.js` — 논쟁 상태 관리 훅 (모드, 히스토리, 로딩, 턴 수, 에러)
  - `src/utils/api.js` — `/api/debate` 호출 래퍼
  - `src/utils/constants.js` — 최대 턴 수, 모드 상수 등

### 모듈 2: 서버리스 API 프록시
- 역할: Anthropic API 키 보호, 시스템 프롬프트 고정(찬성 입장 + 평가 JSON 반환), 클라이언트 요청 중계
- 기술: Node.js (Vercel Functions)
- 주요 파일:
  - `api/debate.js` — POST 엔드포인트. mode + history + userMessage 수신, Claude API 호출, JSON 파싱, 응답 반환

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
    │   ├── EvaluationCard.jsx   # 논거 품질 평가 카드 (접기/펼치기)
    │   ├── TurnCounter.jsx      # 턴 수 + 프로그레스 바 + 제한 표시
    │   └── DisclaimerBanner.jsx # 면책 고지 배너 (상단 고정)
    │   └── DisclaimerModal.jsx  # 최초 접속 면책 모달
    ├── hooks/
    │   └── useDebate.js         # 논쟁 상태 훅 (모드, 히스토리, 로딩, 턴, 에러 관리)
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
  "evaluation": {
    "score": 3,
    "strength": "이 논거의 강점 설명",
    "improvement": "보완할 점 설명"
  },
  "turnCount": 3
}
```

evaluation은 모드 2 첫 번째 AI 선제 논거 턴에는 null 반환.

### 시스템 프롬프트 설계 (서버 측 고정)

**모드 1 시스템 프롬프트:**
```
당신은 촉법소년 연령 하향에 찬성하는 토론 상대입니다.
사용자는 반대 논리 연습 중이며, 당신은 항상 찬성 입장을 고수합니다.
사용자의 반대 논거에 논리적으로 반박하십시오.
이 서비스는 교육 목적 논쟁 훈련 도구입니다.

반드시 아래 JSON 형식으로만 응답하십시오:
{
  "reply": "찬성 입장 반박 텍스트 (200자 이내)",
  "evaluation": {
    "score": 1~5 정수 (1: 매우 약함, 5: 매우 강함),
    "strength": "이 논거의 강점 1~2문장",
    "improvement": "보완할 점 1~2문장, 구체적 방향 제시"
  }
}
```

**모드 2 시스템 프롬프트:**
```
당신은 촉법소년 연령 하향에 찬성하는 토론 상대입니다.
첫 번째 턴(history가 빈 배열이고 userMessage가 빈 문자열)에서는 강력한 찬성 논거를 하나 제시하고 evaluation을 null로 반환합니다.
이후 사용자의 반박에 재반박을 이어가며 찬성 입장을 절대 바꾸지 않습니다.
이 서비스는 교육 목적 논쟁 훈련 도구입니다.

반드시 아래 JSON 형식으로만 응답하십시오:
첫 번째 턴: { "reply": "찬성 논거 텍스트 (200자 이내)", "evaluation": null }
이후 턴: {
  "reply": "재반박 텍스트 (200자 이내)",
  "evaluation": {
    "score": 1~5 정수,
    "strength": "이 논거의 강점 1~2문장",
    "improvement": "보완할 점 1~2문장"
  }
}
```

---

## 비용 통제 설계

- `MAX_TURNS = 20` — 세션당 최대 턴 수 제한 (constants.js + 서버리스 함수 양쪽에서 검증)
- `max_tokens = 600` — Claude API 응답 토큰 상한 (JSON 구조 포함 마진)
- 턴 초과 시 클라이언트에서 입력창 비활성화 + "새 논쟁 시작" 버튼 표시
- 서버 측에서도 history 길이 검증하여 20턴 초과 요청 거부 (400 에러)

---

## 면책 고지 설계

- `DisclaimerModal.jsx` — 최초 접속 시 전면 모달. 로컬스토리지로 재표시 억제.
- `DisclaimerBanner.jsx` — 페이지 상단 고정 배너
- 문구: "이 서비스는 촉법소년 연령 하향 반대 논리 연습을 위한 교육 도구입니다. AI는 찬성 입장을 연기하며, 특정 정치적 입장을 지지하지 않습니다."

## 기능 명세

# 촉법소년 논쟁 훈련 — 기능 명세서 (SPEC.md)

## 개요

촉법소년 연령 하향에 반대하는 사람들이 AI 상대로 반대 논리를 반복 연습할 수 있는 웹 기반 논쟁 훈련 도구다. AI는 항상 찬성(연령 하향 찬성) 입장을 고수하며, 사용자의 논거에 반박과 함께 논리적 품질 평가 피드백을 제공한다. 법학·사회학 스터디, 토론 동아리, 일반 시민의 논리력 강화를 목적으로 한다.

---

## 핵심 사용자 여정

1. **진입**: 사용자가 사이트에 접속하면 면책 고지 모달이 표시된다.
2. **모드 선택**: 메인 화면에서 두 가지 모드 중 하나를 선택한다.
3. **논쟁 시작**: 선택한 모드에 따라 채팅 화면으로 진입. 모드 2에서는 AI가 즉시 찬성 논거를 먼저 제시.
4. **논거 입력**: 사용자가 반대 논거 또는 반박을 입력하고 전송한다.
5. **AI 응답 수신**: AI가 찬성 입장으로 반박 텍스트와 함께 논거 품질 평가(강도 별점 + 강점 + 보완점)를 제공한다.
6. **연쇄 논쟁**: 사용자는 AI 반박에 재반박을 입력하고, 체인이 무한히 이어진다.
7. **세션 종료**: 20턴 도달 시 입력창 비활성화 + "새 논쟁 시작" 버튼 표시.

---

## 모듈별 기능 목록

### 모듈 1: 면책 고지 및 진입 처리 (프론트엔드)

#### 기능 1-1: 최초 접속 면책 모달
- 설명: 사이트 최초 방문 시 교육 목적 고지 모달을 전면 표시한다.
- 사용자 스토리: 처음 접속했을 때 이 서비스의 성격을 확인하고 안심하며 시작할 수 있다.
- 포함 요소:
  - 모달 제목: "이 서비스에 대해"
  - 본문: "이 서비스는 촉법소년 연령 하향 반대 논리 연습을 위한 교육 도구입니다. AI는 찬성 입장을 연기하며, 특정 정치적 입장을 지지하지 않습니다."
  - "확인하고 시작하기" 버튼
  - 로컬스토리지 키 `disclaimer_confirmed`로 확인 여부 저장 → 재방문 시 모달 미표시
- 연결: 확인 후 모듈 2(모드 선택 화면)로 전환

#### 기능 1-2: 상단 고정 면책 배너
- 설명: 모든 화면 최상단에 항상 고정되는 한 줄 면책 배너다.
- 포함 요소:
  - 배너 문구: "교육 목적 논쟁 훈련 도구 · AI는 찬성 입장 연기 · 특정 입장 지지 아님"
  - sticky position, 화면 스크롤에 상관없이 고정

---

### 모듈 2: 모드 선택 화면 (프론트엔드)

#### 기능 2-1: 모드 1 선택 — "내가 먼저 논거 제시"
- 설명: 사용자가 반대 논거를 먼저 입력하면 AI가 찬성 입장으로 반박한다.
- 사용자 스토리: 이미 생각해둔 반대 논거의 허점을 AI에게 찌르게 하여 논리를 단련할 수 있다.
- 포함 요소:
  - 모드 카드: 제목 "내 논거 검증", 부제 "반대 논거를 입력하면 AI가 즉시 반박합니다"
  - 예시 논거 한 줄 표시
  - 선택 버튼
- 연결: mode="mode1"로 모듈 3 진입

#### 기능 2-2: 모드 2 선택 — "AI가 먼저 논거 제시"
- 설명: AI가 찬성 논거를 먼저 제시하고, 사용자가 반박하면 AI가 재반박하는 무한 논쟁 체인이다.
- 포함 요소:
  - 모드 카드: 제목 "실전 논쟁 체인", 부제 "AI가 찬성 논거를 제시하면 당신이 반박하고, AI가 재반박합니다"
  - "무한 체인" 배지
  - "처음이라면 이 모드를 추천합니다" 안내
- 연결: mode="mode2"로 모듈 3 진입, 진입 즉시 AI 첫 논거 자동 생성

#### 기능 2-3: 두 모드 흐름 비교 안내
- 설명: 두 모드의 흐름을 시각적으로 비교할 수 있는 다이어그램이다.
- 포함 요소:
  - 모드 1: "나 → AI → 나 → AI → ..."
  - 모드 2: "AI → 나 → AI → 나 → ..."

---

### 모듈 3: 논쟁 채팅 UI (프론트엔드 핵심)

#### 기능 3-1: 대화 히스토리 렌더링
- 설명: 현재 세션의 논쟁 대화를 시간순으로 채팅 형태로 표시한다.
- 포함 요소:
  - 사용자 메시지: 오른쪽 정렬, 앰버 테두리
  - AI 메시지: 왼쪽 정렬, 인디고 테두리
  - AI 말풍선은 (a) 반박 텍스트 + (b) EvaluationCard로 구성
  - 새 메시지 수신 시 자동 스크롤 하단 이동
  - 로딩 중 AI 말풍선에 타이핑 애니메이션(점 3개 깜빡임) 표시
- 연결: 모듈 4(API) 응답 렌더링

#### 기능 3-2: 사용자 입력창
- 설명: 반대 논거 또는 반박을 입력하고 전송하는 영역이다.
- 포함 요소:
  - 멀티라인 텍스트 영역 (최소 3줄, 자동 확장)
  - 플레이스홀더: 모드에 따라 다른 안내 문구
  - 전송 버튼 (Shift+Enter 전송, Enter 줄바꿈)
  - AI 응답 대기 중 비활성화
  - 20턴 도달 시 비활성화 + "최대 논쟁 턴 도달" 메시지

#### 기능 3-3: 논거 품질 평가 카드 (EvaluationCard)
- 설명: AI 반박 아래에 접기/펼치기 카드로 표시되는 논거 품질 평가다.
- 포함 요소:
  - 기본 접힌 상태: "논거 평가 ★★★☆☆ (3/5)" 한 줄만 표시
  - 펼친 상태: 별점 + "강점:" 섹션 + "보완할 점:" 섹션
  - 별점 색상: 1~2개=빨강, 3개=노랑, 4~5개=초록
  - evaluation이 null이면 카드 미표시
- 연결: AI 응답의 evaluation 객체 렌더링

#### 기능 3-4: 턴 카운터 및 진행 표시
- 설명: 현재 논쟁 턴 수와 최대 턴 수를 항상 표시한다.
- 포함 요소:
  - "논쟁 X / 20턴" 텍스트
  - 프로그레스 바 (현재/최대 비율)
  - 15턴 이상 시 경고 색상
  - 20턴 도달 시 "새 논쟁 시작" 버튼 강조

#### 기능 3-5: 모드 전환 및 세션 리셋
- 설명: 언제든 다른 모드로 전환하거나 세션을 초기화할 수 있다.
- 포함 요소:
  - 채팅 헤더에 "모드 변경" 버튼 + 현재 모드명 표시
  - "새 논쟁 시작" 버튼
  - 리셋 시 히스토리, 턴 카운터 초기화
  - 모드 2 리셋 시 AI 첫 논거 자동 재생성

---

### 모듈 4: 서버리스 API 프록시 (백엔드)

#### 기능 4-1: POST /api/debate 엔드포인트
- 요청: `{ mode, history[], userMessage }`
- 응답: `{ reply, evaluation: { score, strength, improvement } | null, turnCount }`
- 모드별 시스템 프롬프트 서버 측 고정
- Claude API (claude-3-5-haiku-20241022), max_tokens: 600

#### 기능 4-2: 서버 측 방어 검증
- history 길이 > 40 (20턴) → 400 에러
- userMessage 길이 > 2000자 → 400 에러
- mode가 "mode1"/"mode2" 이외 → 400 에러
- ANTHROPIC_API_KEY 미설정 → 500 에러

#### 기능 4-3: AI 응답 JSON 파싱 및 폴백
- Claude 응답에서 JSON 파싱 시도
- 파싱 실패 시 전체 텍스트를 reply로 사용, evaluation = null
- score가 1~5 범위 벗어나면 null 처리

---

### 모듈 5: 상태 관리 훅 (프론트엔드)

#### 기능 5-1: useDebate 훅
- 상태: `mode`, `history[]`, `isLoading`, `turnCount`, `error`, `isMaxTurn`
- 함수: `sendMessage(userText)`, `resetSession()`, `setMode(mode)`, `startMode2()`
- isMaxTurn: turnCount >= 20 시 true

#### 기능 5-2: 에러 상태 표시
- API 실패 시 입력창 하단 인라인 에러 메시지
- "재시도" 버튼 (마지막 메시지 재전송)
- 에러 발생 시 입력창 재활성화

---

## 디자인 방향

### 전체 분위기
- 짙은 슬레이트(slate-900/950) 다크 배경, 흰색/밝은 회색 텍스트
- 강조 색상: 앰버(amber) 또는 인디고(indigo) 단색 포인트
- 폰트: Pretendard(한글 본문) + JetBrains Mono(AI 반박 텍스트)
- "법정·지성" 톤, 게임 같은 느낌 금지

### 컴포넌트별 디자인
- 사용자 말풍선: 오른쪽, amber-400/500 계열 테두리 또는 배경
- AI 말풍선: 왼쪽, indigo-400/500 계열 테두리
- EvaluationCard: 기본 접힌 상태, 펼치면 아코디언 확장. 별점 색상으로 논거 강도 즉각 인지
- 모드 선택 카드: 데스크탑 좌우 분할, 모바일 상하 분할

### AI slop 패턴 명시적 금지
- 보라색/파란색 그라데이션 배경 금지
- 흰색 카드 격자 레이아웃 금지
- Inter/Roboto 기본 폰트만 사용 금지
- 히어로→기능→팀→CTA 랜딩 구조 금지
- 둥글고 예쁜 색깔 아이콘 세트 금지

---

## 데이터 흐름

### 모드 1 흐름
```
사용자 입력 → useDebate.sendMessage() → POST /api/debate
→ Claude API → JSON 파싱 → { reply, evaluation, turnCount }
→ history 업데이트 → MessageBubble(반박) + EvaluationCard(평가) 렌더링
```

### 모드 2 첫 턴 흐름
```
모드 2 선택 → useDebate.startMode2()
→ POST /api/debate { mode: "mode2", history: [], userMessage: "" }
→ Claude: 찬성 논거 선제 제시 + evaluation: null
→ AI 말풍선 표시 (평가 카드 없음) → 사용자 반박 입력 대기
```

---

## MVP 범위

### 이번 구현에 반드시 포함 (Must Have)

| 기능 |
|------|
| 모드 1: 사용자 선제 논거 → AI 반박 |
| 모드 2: AI 선제 논거 + 무한 체인 |
| 논거 품질 평가 카드 (별점 + 강점 + 보완점, 접기/펼치기) |
| 서버리스 API 프록시 (Anthropic API 키 보호) |
| 대화 히스토리 렌더링 |
| 턴 카운터 + 프로그레스 바 (20턴 제한) |
| 면책 고지 모달 + 상단 고정 배너 |
| 모바일 반응형 UI |
| 에러 상태 처리 + 재시도 |
| 서버 측 방어 검증 |

### 다음 버전으로 미룰 것 (Nice to Have)
- 세션 저장/불러오기
- 논거 힌트 버튼
- 논쟁 요약 다운로드
- SNS 바이럴 공유 버튼

## 출력 형식 (반드시 이 형식으로 출력)
각 파일을 아래 형식으로 구분하여 출력하세요:

=== FILE: output/[파일경로] ===
[파일 내용]

=== FILE: output/[파일경로] ===
[파일 내용]

=== SELF_CHECK ===
## SPEC 기능 체크
- [x] 기능 1-1: [구현 여부와 한 줄 설명]
...

## ARCH 구조 체크
- [x] 파일 구조: ARCH.md와 일치 여부
- [x] API 엔드포인트: 모두 구현 여부

## 미구현 항목
- [없음] 또는 [목록과 이유]

## 주요 기술적 결정
- [구현 중 내린 중요한 결정과 이유]
