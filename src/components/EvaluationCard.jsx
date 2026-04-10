import { useState } from "react";

function getScoreTone(score) {
  if (score <= 2) {
    return "bg-[#fff1f1] text-[#a15555] border-[#f4cccc]";
  }

  if (score === 3) {
    return "bg-[#fff7eb] text-[#9c6a2d] border-[#f0d5aa]";
  }

  return "bg-[#eef8f2] text-[#4f7b5f] border-[#c8e1d0]";
}

function StarRating({ score, max = 5 }) {
  return (
    <div className="flex gap-0.5" aria-label={`${score}점 / ${max}점`}>
      {Array.from({ length: max }, (_, i) => (
        <span
          key={i}
          className={`text-lg leading-none ${
            i < score ? "text-[#c97b6b]" : "text-[#e8d5d2]"
          }`}
        >
          ★
        </span>
      ))}
    </div>
  );
}

export default function EvaluationCard({ evaluation }) {
  const [isOpen, setIsOpen] = useState(false);
  const tone = getScoreTone(evaluation.score);

  return (
    <article className="ml-0 max-w-xl rounded-[1.75rem] border border-[#ebdfde] bg-[#fffdfa] shadow-soft sm:ml-8">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-3 p-4 text-left"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#a58b91]">
              논거 평가
            </p>
            <div className="mt-1.5">
              <StarRating score={evaluation.score} />
            </div>
          </div>
          <span className={`rounded-full border px-3 py-1 text-sm ${tone}`}>
            {evaluation.score <= 2
              ? "보강 필요"
              : evaluation.score === 3
                ? "보통"
                : "강점 있음"}
          </span>
        </div>
        <span
          className={`text-[#a58b91] transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
          aria-hidden="true"
        >
          ▾
        </span>
      </button>

      {isOpen && (
        <div className="space-y-3 border-t border-[#f0e4e2] px-4 pb-4 pt-3 text-sm leading-7 text-[#6c617b]">
          <div>
            <p className="font-medium text-ink">이 논거의 강점</p>
            <p>{evaluation.strength}</p>
          </div>
          <div>
            <p className="font-medium text-ink">보완할 점</p>
            <p>{evaluation.improvement}</p>
          </div>
        </div>
      )}
    </article>
  );
}
