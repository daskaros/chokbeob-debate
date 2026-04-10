export const MAX_TURNS = 20;
export const MAX_MESSAGE_LENGTH = 2000;

export const MODE_OPTIONS = [
  {
    id: "mode1",
    shortLabel: "직접 시작",
    title: "내 논리부터 점검하기",
    description:
      "이미 생각해 둔 반대 논리를 먼저 적고, AI의 반박과 피드백을 받아보는 방식입니다. 내 주장에 어떤 보완이 필요한지 차분하게 살펴볼 수 있습니다.",
    flow: "내 생각 정리 → AI 반박 → 피드백 확인",
    hint: "직접 떠오른 생각부터 점검하고 싶을 때",
    metric: "빠른 검증",
    metricCaption: "떠오른 논리를 바로 점검해보기 좋은 방식",
  },
  {
    id: "mode2",
    shortLabel: "AI 시작",
    title: "AI 주장에 답하기",
    description:
      "AI가 먼저 찬성 입장의 논거를 제시합니다. 사용자는 그 주장에 답하면서 실제 대화 흐름처럼 반박 연습을 이어갈 수 있습니다.",
    flow: "AI 주장 확인 → 내 답변 → AI 재반박",
    hint: "무엇부터 말해야 할지 막막할 때",
    metric: "실전 감각",
    metricCaption: "처음 시작할 때 부담이 적은 방식",
  },
];

export const MODE_META = {
  mode1: {
    title: "내 논리부터 점검하기",
    placeholder:
      "먼저 떠오른 반대 논리를 적어보세요. 예: 촉법소년 범죄의 원인은 연령보다 환경과 지원 체계의 부재에 가깝습니다.",
    emptyState:
      "반대 논리를 입력하면 AI가 찬성 입장에서 반박하고, 함께 강점과 보완점을 짚어줍니다.",
    chatDescription:
      "준비한 생각을 먼저 적어보면 AI가 바로 반박합니다. 표현을 조금씩 바꿔가며 내 논리를 더 또렷하게 다듬어보세요.",
    initialActionLabel: "의견 보내기",
    followupActionLabel: "반박 보내기",
  },
  mode2: {
    title: "AI 주장에 답하기",
    placeholder: "AI가 제시한 주장에 어떻게 답할지 적어보세요.",
    emptyState:
      "채팅이 시작되면 AI가 먼저 찬성 입장의 주장을 제시합니다. 그 말에 답하면서 반박 연습을 이어가보세요.",
    chatDescription:
      "AI가 먼저 주장을 꺼내고, 사용자가 이에 답하는 흐름입니다. 실제 대화처럼 주고받는 연습을 해보기에 적합합니다.",
    initialActionLabel: "답변 보내기",
    followupActionLabel: "반박 보내기",
  },
};
