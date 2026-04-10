import { MAX_TURNS } from "../utils/constants";

export default function TurnCounter({ turnCount }) {
  const progress = Math.min((turnCount / MAX_TURNS) * 100, 100);
  const isNearLimit = turnCount >= 15;

  return (
    <section className="rounded-[1.75rem] border border-[#ecdedf] bg-[#fffdfb] p-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-[#8a7789]">논쟁 진행</p>
          <p className="mt-1 font-display text-2xl text-ink">
            {turnCount} / {MAX_TURNS} 턴
          </p>
        </div>
        <p className={`text-sm ${isNearLimit ? "text-[#ac665a]" : "text-[#7d6d7c]"}`}>
          {isNearLimit ? "마무리 논리를 준비할 시점입니다." : "핵심 논거를 천천히 다듬어보세요."}
        </p>
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#f1e7e6]">
        <div
          className={`h-full rounded-full transition-all ${
            isNearLimit ? "bg-[#d88c73]" : "bg-sage-400"
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </section>
  );
}
