import { MODE_OPTIONS } from "../utils/constants";

export default function ModeSelector({ onSelectMode }) {
  return (
    <section className="rounded-[2rem] border border-white/70 bg-white/75 p-5 shadow-soft backdrop-blur sm:p-7 lg:p-6 animate-float-in">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-[#9f7e86]">
          Training Modes
        </p>
        <h2 className="mt-2 font-display text-[2rem] leading-tight text-ink lg:text-[1.8rem]">
          오늘의 연습 방식을 고르세요
        </h2>
      </div>

      <div className="mt-6 grid gap-3 lg:gap-4">
        {MODE_OPTIONS.map((mode) => (
          <article
            key={mode.id}
            className="rounded-[1.75rem] border border-[#f3e2e3] bg-[#fffdfc] p-4 lg:p-5 transition hover:-translate-y-0.5 hover:shadow-soft"
          >
            <div className="flex flex-col gap-4">
              <div className="space-y-2.5">
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-blush-100 px-3 py-1 text-xs text-blush-600">
                    {mode.shortLabel}
                  </span>
                  <span className="text-xs text-[#8a7789]">{mode.hint}</span>
                </div>
                <h3 className="font-display text-[1.65rem] leading-tight text-ink lg:text-[1.5rem]">
                  {mode.title}
                </h3>
                <p className="max-w-xl text-sm leading-6 text-[#6c617b]">
                  {mode.description}
                </p>
                <p className="text-sm text-[#8a7789]">{mode.flow}</p>
              </div>

              <button
                type="button"
                onClick={() => onSelectMode(mode.id)}
                className="inline-flex w-full items-center justify-center rounded-full bg-ink px-5 py-3 text-white transition hover:bg-[#4b4261]"
              >
                연습 시작하기
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
