import { buildMockDebateReply } from "./mockDebate";

function isLikelyJsonResponse(response) {
  const contentType = response.headers.get("content-type") || "";
  return contentType.includes("application/json");
}

export async function requestDebateReply(payload) {
  // 네트워크 오류(서버 미실행)만 DEV mock으로 대체, API 오류는 그대로 전파
  let response;
  try {
    response = await fetch("/api/debate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch (networkError) {
    if (import.meta.env.DEV) {
      return buildMockDebateReply(payload);
    }
    throw networkError;
  }

  if (!response.ok) {
    const data = isLikelyJsonResponse(response) ? await response.json() : null;
    throw new Error(data?.error || "API 요청에 실패했습니다.");
  }

  if (!isLikelyJsonResponse(response)) {
    throw new Error("JSON 응답이 아닙니다.");
  }

  return await response.json();
}
