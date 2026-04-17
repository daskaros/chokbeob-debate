import { useEffect, useState } from "react";

function formatDisplayDate(value) {
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(value));
}

function formatNumber(value) {
  return new Intl.NumberFormat("ko-KR").format(value);
}

export default function AdminPage() {
  const [stats, setStats] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(true);

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const token = searchParams.get("token");

    if (!token) {
      setIsAuthorized(false);
      setIsLoading(false);
      return;
    }

    const loadStats = async () => {
      try {
        const response = await fetch(`/api/admin?token=${encodeURIComponent(token)}`);

        if (response.status === 401) {
          setIsAuthorized(false);
          setStats([]);
          return;
        }

        if (!response.ok) {
          throw new Error("통계를 불러오지 못했습니다.");
        }

        const payload = await response.json();
        setStats(Array.isArray(payload.stats) ? payload.stats : []);
        setIsAuthorized(true);
      } catch (_) {
        setStats([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadStats();
  }, []);

  const today = stats[stats.length - 1] || { total: 0, mode1: 0, mode2: 0 };
  const totals = stats.reduce(
    (accumulator, item) => ({
      total: accumulator.total + item.total,
      mode1: accumulator.mode1 + item.mode1,
      mode2: accumulator.mode2 + item.mode2,
    }),
    { total: 0, mode1: 0, mode2: 0 },
  );
  const ratioBase = totals.mode1 + totals.mode2;
  const mode1Ratio = ratioBase ? Math.round((totals.mode1 / ratioBase) * 100) : 0;
  const mode2Ratio = ratioBase ? 100 - mode1Ratio : 0;
  const summary = {
    todayTotal: today.total,
    monthlyTotal: totals.total,
    ratioLabel: `${mode1Ratio}% / ${mode2Ratio}%`,
  };
  const rows = [...stats].reverse();
  const hasData = stats.some((item) => item.total > 0 || item.mode1 > 0 || item.mode2 > 0);
  const currentDateLabel = new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  }).format(new Date());

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 px-6 py-24 text-slate-100">
        <div className="mx-auto max-w-6xl">
          <p className="text-lg text-slate-300">통계를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-slate-950 px-6 py-24 text-slate-100">
        <div className="mx-auto max-w-6xl rounded-3xl border border-slate-800 bg-slate-900/80 p-8">
          <h1 className="font-display text-3xl">관리자 대시보드</h1>
          <p className="mt-4 text-slate-300">접근 권한이 없습니다.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 px-6 py-12 text-slate-100 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-6xl space-y-8">
        <header className="flex flex-col gap-3 border-b border-slate-800 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-amber-400">Admin</p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl">관리자 대시보드</h1>
          </div>
          <p className="text-sm text-slate-400">{currentDateLabel}</p>
        </header>

        <section className="grid gap-4 md:grid-cols-3">
          <article className="rounded-lg border border-slate-700 bg-slate-800 p-5">
            <p className="text-sm text-slate-400">오늘 총 요청</p>
            <p className="mt-3 text-3xl font-semibold text-amber-400">
              {formatNumber(summary.todayTotal)}
            </p>
          </article>
          <article className="rounded-lg border border-slate-700 bg-slate-800 p-5">
            <p className="text-sm text-slate-400">30일 총 요청</p>
            <p className="mt-3 text-3xl font-semibold text-indigo-400">
              {formatNumber(summary.monthlyTotal)}
            </p>
          </article>
          <article className="rounded-lg border border-slate-700 bg-slate-800 p-5">
            <p className="text-sm text-slate-400">모드1 / 모드2 비율</p>
            <p className="mt-3 text-3xl font-semibold text-emerald-400">{summary.ratioLabel}</p>
          </article>
        </section>

        {hasData ? (
          <section className="overflow-hidden rounded-2xl border border-slate-800">
            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse text-left text-sm">
                <thead className="bg-slate-800">
                  <tr>
                    <th className="px-4 py-3 font-medium text-slate-200">날짜</th>
                    <th className="px-4 py-3 font-medium text-amber-400">총 요청</th>
                    <th className="px-4 py-3 font-medium text-indigo-400">모드1</th>
                    <th className="px-4 py-3 font-medium text-emerald-400">모드2</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((item, index) => (
                    <tr
                      key={item.date}
                      className={index % 2 === 0 ? "bg-slate-950" : "bg-slate-900"}
                    >
                      <td className="px-4 py-3 text-slate-200">{formatDisplayDate(item.date)}</td>
                      <td className="px-4 py-3 text-slate-100">{formatNumber(item.total)}</td>
                      <td className="px-4 py-3 text-slate-100">{formatNumber(item.mode1)}</td>
                      <td className="px-4 py-3 text-slate-100">{formatNumber(item.mode2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : (
          <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8">
            <p className="text-slate-300">아직 기록된 데이터가 없습니다.</p>
          </section>
        )}
      </div>
    </div>
  );
}
