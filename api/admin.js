function sendJson(response, statusCode, body) {
  response.status(statusCode).setHeader("Content-Type", "application/json; charset=utf-8");
  response.send(JSON.stringify(body));
}

function formatDate(date) {
  return date.toISOString().slice(0, 10);
}

function buildDateRange(days) {
  const dates = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const date = new Date(today);
    date.setDate(today.getDate() - offset);
    dates.push(formatDate(date));
  }

  return dates;
}

function normalizeStats(date, value) {
  return {
    date,
    total: Number(value?.total || 0),
    mode1: Number(value?.mode1 || 0),
    mode2: Number(value?.mode2 || 0),
  };
}

async function loadStats(dates) {
  try {
    const { Redis } = require("@upstash/redis");
    const redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    });

    const stats = await Promise.all(
      dates.map(async (date) => {
        const value = await redis.hgetall(`stats:${date}`);
        return normalizeStats(date, value);
      }),
    );

    return stats;
  } catch (_) {
    return dates.map((date) => normalizeStats(date, null));
  }
}

module.exports = async function handler(request, response) {
  if (request.method !== "GET") {
    return sendJson(response, 405, { error: "허용되지 않은 메서드입니다." });
  }

  const adminToken = process.env.ADMIN_TOKEN;
  const token = request.query?.token;

  if (!adminToken || token !== adminToken) {
    return sendJson(response, 401, { error: "인증 실패" });
  }

  const dates = buildDateRange(30);
  const stats = await loadStats(dates);

  return sendJson(response, 200, { stats });
};
