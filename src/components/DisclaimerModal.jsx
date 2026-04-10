export default function DisclaimerModal({ isOpen, onConfirm }) {
  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#483b49]/30 px-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="disclaimer-title"
    >
      <div className="w-full max-w-xl rounded-4xl border border-white/80 bg-[#fffaf8] p-8 shadow-soft">
        <p className="text-sm uppercase tracking-[0.24em] text-blush-500">
          시작 전 안내
        </p>
        <h2 id="disclaimer-title" className="mt-3 font-display text-3xl text-ink">
          이 서비스는 교육용 논리 훈련 도구입니다
        </h2>
        <p className="mt-5 leading-8 text-[#6c617b]">
          촉법소년 연령 하향 반대 논리를 반복 연습하기 위한 도구입니다. AI는
          항상 찬성 입장을 연기하지만, 특정 정치적 입장을 지지하려는 목적은
          아닙니다.
        </p>
        <button
          type="button"
          onClick={onConfirm}
          className="mt-8 inline-flex rounded-full bg-blush-500 px-6 py-3 text-white transition hover:bg-blush-600"
        >
          확인하고 시작하기
        </button>
      </div>
    </div>
  );
}
