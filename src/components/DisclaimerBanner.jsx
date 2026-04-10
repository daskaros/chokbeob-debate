export default function DisclaimerBanner() {
  return (
    <div className="fixed inset-x-0 top-0 z-30 border-b border-white/70 bg-white/75 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 text-sm text-[#6f6378] sm:px-6 lg:px-8">
        <span>교육 목적 토론 훈련 도구</span>
        <span className="hidden sm:inline">
          AI는 찬성 입장을 연기하며 특정 정치적 입장을 지지하지 않습니다
        </span>
      </div>
    </div>
  );
}
