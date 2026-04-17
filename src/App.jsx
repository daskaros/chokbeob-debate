import { useEffect, useState } from "react";
import AdminPage from "./components/AdminPage";
import DebateChat from "./components/DebateChat";
import DisclaimerBanner from "./components/DisclaimerBanner";
import DisclaimerModal from "./components/DisclaimerModal";
import ModeSelector from "./components/ModeSelector";
import { MODE_OPTIONS } from "./utils/constants";

const DISCLAIMER_KEY = "disclaimer_confirmed";

export default function App() {
  const [isAdminPage, setIsAdminPage] = useState(false);
  const [isDisclaimerOpen, setIsDisclaimerOpen] = useState(false);
  const [selectedMode, setSelectedMode] = useState(null);

  useEffect(() => {
    if (window.location.pathname === "/admin") {
      setIsAdminPage(true);
      return;
    }

    const isConfirmed = window.localStorage.getItem(DISCLAIMER_KEY) === "true";
    setIsDisclaimerOpen(!isConfirmed);
  }, []);

  const handleConfirm = () => {
    window.localStorage.setItem(DISCLAIMER_KEY, "true");
    setIsDisclaimerOpen(false);
  };

  if (isAdminPage) {
    return <AdminPage />;
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <div className="page-glow" aria-hidden="true" />
      <DisclaimerBanner />
      <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 pb-12 pt-24 sm:px-6 lg:px-8">
        <section className="grid gap-8 lg:grid-cols-[1.18fr_0.82fr] lg:items-start">
          <div className="space-y-6 animate-float-in">
            <p className="inline-flex rounded-full border border-blush-200 bg-white/80 px-4 py-2 text-sm text-blush-600 shadow-soft backdrop-blur">
              교육용 논리 훈련 도구
            </p>
            <div className="space-y-4">
              <h1 className="max-w-3xl font-display text-4xl leading-tight text-ink sm:text-5xl lg:text-6xl">
                촉법소년 논쟁 훈련
              </h1>
              <p className="max-w-2xl text-base leading-8 text-[#6c617b] sm:text-lg">
                AI는 항상 찬성 입장을 유지하며 답합니다. 사용자는 반대 논리를
                정리하고, 그에 대한 반박과 피드백을 보며 다음 문장을 더 분명하게
                다듬을 수 있습니다.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {MODE_OPTIONS.map((mode) => (
                <article
                  key={mode.id}
                  className="rounded-4xl border border-white/70 bg-white/80 p-5 shadow-soft backdrop-blur"
                >
                  <p className="text-sm text-[#8a7789]">{mode.shortLabel}</p>
                  <p className="mt-2 font-display text-2xl text-ink">
                    {mode.metric}
                  </p>
                  <p className="mt-3 text-sm leading-6 text-[#6c617b]">
                    {mode.metricCaption}
                  </p>
                </article>
              ))}
            </div>
            <div className="flex justify-start">
              <p className="w-fit rounded-full bg-sage-100 px-4 py-2 text-sm text-sage-700 shadow-soft">
                처음이라면 AI 시작부터 해보세요
              </p>
            </div>
          </div>

          {selectedMode ? (
            <DebateChat
              key={selectedMode}
              mode={selectedMode}
              onBack={() => setSelectedMode(null)}
            />
          ) : (
            <ModeSelector onSelectMode={setSelectedMode} />
          )}
        </section>
      </main>
      <DisclaimerModal isOpen={isDisclaimerOpen} onConfirm={handleConfirm} />
    </div>
  );
}
