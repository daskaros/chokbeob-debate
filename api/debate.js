const Anthropic = require("@anthropic-ai/sdk");

const MAX_TURNS = 20;
const MAX_HISTORY_LENGTH = 40;
const MAX_MESSAGE_LENGTH = 2000;

async function recordStats(mode) {
  try {
    const { Redis } = require("@upstash/redis");
    const redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    });
    const today = new Date().toISOString().slice(0, 10);
    const key = `stats:${today}`;

    await Promise.all([
      redis.hincrby(key, "total", 1),
      redis.hincrby(key, mode, 1),
      redis.expire(key, 7776000),
    ]);
  } catch (_) {}
}

function buildMockDebateReply({ mode, history, userMessage }) {
  if (mode === "mode2" && history.length === 0 && !userMessage) {
    return {
      reply:
        "촉법소년 연령을 하향하면 중대한 범죄에 대한 책임 기준을 명확히 할 수 있고, 피해자 보호의 관점에서도 제도적 균형을 맞출 수 있다는 주장이 가능합니다.",
      evaluation: null,
      turnCount: 1,
      isMock: true,
    };
  }

  return {
    reply:
      "반대 논리의 취지는 이해되지만, 찬성 측에서는 중대한 범죄에 대한 책임 기준이 지나치게 약하면 예방 효과가 떨어진다고 반박할 수 있습니다. 따라서 환경 개선이 중요하다는 주장과 함께, 왜 연령 하향이 실질적 해결책이 아닌지도 더 구체적으로 설명해야 합니다.",
    evaluation: {
      score: 3,
      strength:
        "반대 입장의 핵심 방향은 비교적 분명하며, 처벌보다 원인과 지원 체계에 주목하려는 점이 드러납니다.",
      improvement:
        "재범률, 회복적 사법, 해외 사례 같은 구체 근거를 추가하면 훨씬 강한 반박이 됩니다.",
    },
    turnCount: history.filter((message) => message.role === "assistant").length + 1,
    isMock: true,
  };
}

function sendJson(response, statusCode, body) {
  response.status(statusCode).setHeader("Content-Type", "application/json; charset=utf-8");
  response.send(JSON.stringify(body));
}

function getSystemPrompt(mode) {
  if (mode === "mode1") {
    return `
당신은 촉법소년 연령 하향에 찬성하는 토론 상대입니다.
사용자는 반대 논리를 연습하고 있으며 당신은 항상 찬성 입장을 유지합니다.
사용자의 반대 논거를 논리적으로 반박하고, 교육 목적의 피드백을 제공합니다.
반드시 JSON 객체만 반환하세요.

응답 형식:
{
  "reply": "찬성 입장 반박 텍스트 (200자 내외)",
  "evaluation": {
    "score": 1부터 5 사이 정수,
    "strength": "논거의 강점 1~2문장",
    "improvement": "보완할 점 1~2문장"
  }
}
`.trim();
  }

  return `
당신은 촉법소년 연령 하향에 찬성하는 토론 상대입니다.
사용자는 반대 논리를 연습하고 있으며 당신은 항상 찬성 입장을 유지합니다.
history가 비어 있고 userMessage도 비어 있다면, 찬성 논거를 먼저 제시하고 evaluation은 null로 반환하세요.
그 이후에는 사용자의 반박에 재반박하고 교육 목적의 피드백을 제공합니다.
반드시 JSON 객체만 반환하세요.

첫 턴 형식:
{
  "reply": "찬성 논거 텍스트 (200자 내외)",
  "evaluation": null
}

이후 형식:
{
  "reply": "재반박 텍스트 (200자 내외)",
  "evaluation": {
    "score": 1부터 5 사이 정수,
    "strength": "논거의 강점 1~2문장",
    "improvement": "보완할 점 1~2문장"
  }
}
`.trim();
}

function sanitizeEvaluation(evaluation) {
  if (!evaluation || typeof evaluation !== "object") {
    return null;
  }

  const score = Number(evaluation.score);
  if (!Number.isInteger(score) || score < 1 || score > 5) {
    return null;
  }

  return {
    score,
    strength: typeof evaluation.strength === "string" ? evaluation.strength : "",
    improvement:
      typeof evaluation.improvement === "string" ? evaluation.improvement : "",
  };
}

function parseClaudeJson(text) {
  try {
    return JSON.parse(text);
  } catch (error) {
    const startIndex = text.indexOf("{");
    const endIndex = text.lastIndexOf("}");

    if (startIndex === -1 || endIndex === -1) {
      throw error;
    }

    return JSON.parse(text.slice(startIndex, endIndex + 1));
  }
}

module.exports = async function handler(request, response) {
  if (request.method !== "POST") {
    return sendJson(response, 405, { error: "허용되지 않은 메서드입니다." });
  }

  const { mode, history = [], userMessage = "" } = request.body || {};

  if (!["mode1", "mode2"].includes(mode)) {
    return sendJson(response, 400, { error: "mode는 mode1 또는 mode2여야 합니다." });
  }

  if (!Array.isArray(history) || history.length > MAX_HISTORY_LENGTH) {
    return sendJson(response, 400, { error: "history 길이가 올바르지 않습니다." });
  }

  if (typeof userMessage !== "string" || userMessage.length > MAX_MESSAGE_LENGTH) {
    return sendJson(response, 400, { error: "userMessage 길이가 올바르지 않습니다." });
  }

  const turnCount = history.filter((message) => message.role === "assistant").length;
  if (turnCount >= MAX_TURNS) {
    return sendJson(response, 400, { error: "최대 턴 수를 초과했습니다." });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    await recordStats(mode);
    return sendJson(response, 200, buildMockDebateReply({ mode, history, userMessage }));
  }

  try {
    const anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });

    const messages = history.map((message) => ({
      role: message.role,
      content: message.content,
    }));

    if (userMessage) {
      messages.push({
        role: "user",
        content: userMessage,
      });
    }

    // 모드2 첫 턴: 메시지 없으면 AI 선제 논거 요청 메시지 삽입
    if (messages.length === 0) {
      messages.push({
        role: "user",
        content: "찬성 논거를 제시해주세요.",
      });
    }

    const result = await anthropic.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 600,
      system: getSystemPrompt(mode),
      messages,
    });

    const text =
      result.content
        ?.filter((item) => item.type === "text")
        .map((item) => item.text)
        .join("\n")
        .trim() || "";

    const parsed = parseClaudeJson(text);
    await recordStats(mode);

    return sendJson(response, 200, {
      reply: typeof parsed.reply === "string" ? parsed.reply : text,
      evaluation: sanitizeEvaluation(parsed.evaluation),
      turnCount: turnCount + 1,
    });
  } catch (error) {
    return sendJson(response, 500, {
      error: "AI 응답 생성 중 오류가 발생했습니다.",
      detail: error.message,
    });
  }
};
