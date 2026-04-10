import { useEffect, useMemo, useRef, useState } from "react";
import { requestDebateReply } from "../utils/api";
import { MAX_TURNS } from "../utils/constants";

function createMessage(role, content, evaluation = null, meta = {}) {
  return {
    id: `${role}-${crypto.randomUUID()}`,
    role,
    content,
    evaluation,
    ...meta,
  };
}

export default function useDebate(mode) {
  const [history, setHistory] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastSubmittedText, setLastSubmittedText] = useState("");
  const [responseSource, setResponseSource] = useState("live");
  const hasBootstrappedRef = useRef(false);

  const turnCount = useMemo(
    () => history.filter((message) => message.role === "assistant").length,
    [history],
  );
  const isMaxTurn = turnCount >= MAX_TURNS;

  const runAssistantTurn = async (userMessage, historyOverride) => {
    const baseHistory = historyOverride || history;
    const trimmed = userMessage.trim();
    const isMode2BootTurn = mode === "mode2" && baseHistory.length === 0 && !trimmed;
    const baseTurnCount = baseHistory.filter(
      (message) => message.role === "assistant",
    ).length;

    if (baseTurnCount >= MAX_TURNS) {
      setError("최대 20턴까지 진행할 수 있습니다.");
      return;
    }

    if (!trimmed && !isMode2BootTurn) {
      return;
    }

    const nextHistory =
      trimmed.length > 0 ? [...baseHistory, createMessage("user", trimmed)] : [...baseHistory];

    if (trimmed.length > 0) {
      setHistory(nextHistory);
      setInput("");
      setLastSubmittedText(trimmed);
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await requestDebateReply({
        mode,
        history: nextHistory.map(({ role, content }) => ({ role, content })),
        userMessage: trimmed,
      });

      setHistory((current) => [
        ...current,
        createMessage("assistant", response.reply, response.evaluation, {
          isMock: Boolean(response.isMock),
        }),
      ]);
      setResponseSource(response.isMock ? "mock" : "live");
    } catch (requestError) {
      setError(
        requestError.message || "응답을 가져오지 못했습니다. 잠시 후 다시 시도해 주세요.",
      );

      if (trimmed.length > 0) {
        setInput(trimmed);
        setHistory(baseHistory);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    hasBootstrappedRef.current = false;
    setHistory([]);
    setInput("");
    setError("");
    setLastSubmittedText("");
    setResponseSource("live");
  }, [mode]);

  useEffect(() => {
    if (mode !== "mode2" || hasBootstrappedRef.current) {
      return;
    }

    hasBootstrappedRef.current = true;
    void runAssistantTurn("", []);
  }, [mode]);

  const sendMessage = async () => {
    await runAssistantTurn(input);
  };

  const retryLastMessage = async () => {
    if (isLoading || !lastSubmittedText) {
      return;
    }

    const previousHistory = history.slice(0, -1);
    await runAssistantTurn(lastSubmittedText, previousHistory);
  };

  const resetSession = () => {
    setHistory([]);
    setInput("");
    setError("");
    setLastSubmittedText("");
    setResponseSource("live");

    if (mode === "mode2") {
      hasBootstrappedRef.current = true;
      void runAssistantTurn("", []);
      return;
    }

    hasBootstrappedRef.current = false;
  };

  return {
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
  };
}
