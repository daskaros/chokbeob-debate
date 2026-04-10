# 프로젝트 유형 분석

## 판별 유형
fullstack

## 판별 근거
- AI 기능(찬성 입장 AI 반박/재반박) + 사용자 인터페이스 조합 → fullstack 신호
- Vercel/Netlify 서버리스 함수로 API 키 보호 요구 → 백엔드(서버리스 함수) 필요
- 외부 AI API(OpenAI 또는 Anthropic) 연동 → 외부 서비스 연동 신호

## 주요 구성 요소
- 프론트엔드: 있음 (웹 브라우저, React 또는 Vanilla JS 단일 페이지)
- 백엔드: 있음 (Vercel/Netlify 서버리스 함수 — API 키 보호 및 AI API 프록시)
- 데이터베이스: 없음 (상태는 클라이언트 세션 내 메모리로만 유지)
- 외부 서비스: OpenAI API (또는 Anthropic Claude API) — 논쟁 응답 생성
- AI/ML: 있음 — 촉법소년 연령 하향 찬성 입장 고수, 사용자 반대 논리에 반박/재반박 생성

## 복잡도 예상
medium
근거: 서버리스 API 프록시 + 두 가지 논쟁 모드(사용자 선제 입력 vs AI 선제 제시) + 무한 논쟁 체인 상태 관리가 필요하지만, DB 없이 클라이언트 상태만으로 동작하여 인프라 복잡도는 낮음
