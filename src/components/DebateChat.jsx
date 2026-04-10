import { useEffect, useRef } from "react";
import useDebate from "../hooks/useDebate";
import { MAX_MESSAGE_LENGTH, MODE_META } from "../utils/constants";
import EvaluationCard from "./EvaluationCard";
import MessageBubble from "./MessageBubble";
import TurnCounter from "./TurnCounter";

function LoadingBubble() {
  return (
    <div className="max-w-xl rounded-[1.75rem] rounded-tl-md bg-[#f6eeec] px-5 py-4 text-[#766774] shadow-soft">
      <div className="flex gap-2">
        <span className="h-2.5 w-2.5 rounded-full bg-blush-300 animate-pulse-dot" />
        <span
          className="h-2.5 w-2.5 rounded-full bg-blush-300 animate-pulse-dot"
          style={{ animationDelay: "0.15s" }}
        />
        <span
          className="h-2.5 w-2.5 rounded-full bg-blush-300 animate-pulse-dot"
          style={{ animationDelay: "0.3s" }}
        />
      </div>
    </div>
  );
}

export default function DebateChat({ mode, onBack }) {
  const {
    history,
    input,
    setInput,
    sendMessage,
    resetSession,
    retryLastMessage,
    error,
    isLoading,
    turnCount,
    isMaxTurn,
    responseSource,
  } = useDebate(mode);
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);
  const meta = MODE_META[mode];
  const characterCount = input.length;
  const hasAssistantMessage = history.some((message) => message.role === "assistant");
  const submitLabel =
    history.length === 0 || !hasAssistantMessage
      ? meta.initialActionLabel
      : meta.followupActionLabel;
  const isOverLimit = characterCount > MAX_MESSAGE_LENGTH;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history, isLoading]);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) {
      return;
    }

    textarea.style.height = "0px";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 260)}px`;
  }, [input]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    await sendMessage();
  };

  const handleKeyDown = async (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      await sendMessage();
    }
  };

  return (
    <section className="flex min-h-[720px] flex-col rounded-[2rem] border border-white/70 bg-white/75 p-4 shadow-soft backdrop-blur sm:p-6 animate-float-in">
      <div className="flex flex-col gap-4 border-b border-[#f0e0de] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="text-sm text-[#8a7789] transition hover:text-ink"
          >
            모드 선택으로 돌아가기
          </button>
          <h2 className="mt-3 font-display text-3xl text-ink">{meta.title}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-[#6c617b]">
            {meta.chatDescription}
          </p>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={resetSession}
            className="inline-flex min-w-[132px] items-center justify-center rounded-full border border-[#ead7d7] px-4 py-2 text-xs text-[#6c617b] transition hover:border-blush-300 hover:text-ink"
          >
            다시 시작
          </button>
        </div>
      </div>

      <div className="mt-5">
        <TurnCounter turnCount={turnCount} />
      </div>

      {responseSource === "mock" ? (
        <div className="mt-4 rounded-[1.5rem] border border-[#eadfd7] bg-[#fff8f2] px-4 py-3 text-sm leading-6 text-[#8c6a58]">
          현재는 목업 응답으로 동작 중입니다. <code>ANTHROPIC_API_KEY</code>를
          추가하면 같은 흐름에서 실제 AI 응답으로 전환됩니다.
        </div>
      ) : null}

      <div
        className="soft-scrollbar mt-5 flex-1 space-y-4 overflow-y-auto pr-1"
        aria-live="polite"
      >
        {history.length === 0 ? (
          <div className="rounded-[1.75rem] border border-dashed border-[#e8d7d7] bg-[#fffdfb] px-5 py-6 text-sm leading-7 text-[#766774]">
            {meta.emptyState}
          </div>
        ) : null}

        {history.map((message) => (
          <div key={message.id} className="space-y-3">
            <MessageBubble
              role={message.role}
              content={message.content}
              isMock={message.isMock}
            />
            {message.role === "assistant" && message.evaluation ? (
              <EvaluationCard evaluation={message.evaluation} />
            ) : null}
          </div>
        ))}

        {isLoading ? <LoadingBubble /> : null}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-3 border-t border-[#f0e0de] pt-5">
        {error ? (
          <div className="rounded-3xl border border-[#f3d0d0] bg-[#fff2f2] px-4 py-3 text-sm text-[#9f5050]">
            {error}
          </div>
        ) : null}
        <div className="text-sm text-[#8a7789]">
          <p>
            예시를 참고해 자유롭게 적어보세요. 최대 {MAX_MESSAGE_LENGTH}자까지
            입력할 수 있습니다.
          </p>
        </div>
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={meta.placeholder}
          aria-label="논거 입력"
          className={`min-h-[132px] w-full resize-none rounded-[1.75rem] border bg-[#fffdfb] px-5 py-4 text-[15px] leading-7 text-ink outline-none transition placeholder:text-[#b19aa2] focus:ring-2 ${
            isOverLimit
              ? "border-[#e39a9a] focus:border-[#d36b6b] focus:ring-[#f4d1d1]"
              : "border-[#eadcdc] focus:border-blush-300 focus:ring-blush-100"
          }`}
          disabled={isLoading || isMaxTurn}
        />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2 text-sm text-[#8a7789]">
            <p>Enter로 전송하고 Shift+Enter로 줄바꿈합니다.</p>
            <p className={isOverLimit ? "text-[#b35c5c]" : ""}>
              {characterCount} / {MAX_MESSAGE_LENGTH}자
            </p>
            {error ? (
              <button
                type="button"
                onClick={retryLastMessage}
                disabled={isLoading}
                className="w-fit rounded-full border border-[#e8d2d2] px-3 py-1.5 text-[#7f6470] transition hover:border-blush-300 hover:text-ink disabled:cursor-not-allowed disabled:opacity-60"
              >
                마지막 입력 다시 보내기
              </button>
            ) : null}
          </div>
          <button
            type="submit"
            disabled={isLoading || isMaxTurn || !input.trim() || isOverLimit}
            className="inline-flex min-w-[160px] items-center justify-center rounded-full bg-sage-500 px-5 py-3 text-sm text-white transition hover:bg-sage-600 disabled:cursor-not-allowed disabled:bg-sage-300"
            aria-label="반박 보내기"
          >
            {isMaxTurn ? "최대 턴 도달" : isLoading ? "응답 생성 중..." : submitLabel}
          </button>
        </div>
      </form>
    </section>
  );
}
