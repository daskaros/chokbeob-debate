const MODE2_OPENERS = [
  "촉법소년 연령을 낮추면 반복 범죄에 대한 경각심을 높일 수 있고, 피해자 보호 관점에서도 사회적 책임을 분명히 할 수 있습니다.",
  "강력 범죄를 저지른 청소년에게 현행 기준이 지나치게 관대하다는 인식이 커지고 있으므로, 연령 하향은 법 감정 회복에 필요하다는 주장이 가능합니다.",
  "연령 하향은 단순 처벌 강화가 아니라, 중대한 범죄에 대해서는 분명한 책임 기준을 세워 재범 억제 효과를 기대할 수 있다는 논리로 제시될 수 있습니다.",
];

function clampScore(score) {
  return Math.max(1, Math.min(5, score));
}

export function buildMockDebateReply({ mode, history, userMessage }) {
  if (mode === "mode2" && history.length === 0 && !userMessage) {
    return {
      reply: MODE2_OPENERS[history.length % MODE2_OPENERS.length],
      evaluation: null,
      turnCount: 1,
      isMock: true,
    };
  }

  const sourceText = userMessage || "";
  const lengthScore = sourceText.length > 140 ? 4 : sourceText.length > 70 ? 3 : 2;
  const evidenceBoost =
    /(통계|근거|사례|연구|재범|환경|지원|예방|회복)/.test(sourceText) ? 1 : 0;
  const score = clampScore(lengthScore + evidenceBoost);

  return {
    reply:
      "지금 논리는 방향이 분명하지만, 찬성 측에서는 '피해자 보호'와 '재범 억제'를 근거로 다시 반박할 수 있습니다. 특히 환경 요인을 말할 때도, 그 사실이 곧 책임 기준 완화로 이어지는지까지 더 설명해야 설득력이 높아집니다.",
    evaluation: {
      score,
      strength:
        score >= 4
          ? "문장의 초점이 비교적 분명하고, 처벌보다 원인 분석이 중요하다는 관점을 유지하고 있습니다."
          : "주장의 방향은 보이지만, 왜 그 논리가 더 타당한지 연결 문장이 조금 더 필요합니다.",
      improvement:
        "구체적인 사례나 통계, 또는 '연령 하향이 왜 문제 해결로 이어지지 않는지'를 한 문장 더 덧붙이면 반박력이 올라갑니다.",
    },
    turnCount: history.filter((message) => message.role === "assistant").length + 1,
    isMock: true,
  };
}
