export default function MessageBubble({ role, content, isMock = false }) {
  const isUser = role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[90%] rounded-[1.75rem] px-5 py-4 text-sm leading-7 shadow-soft sm:max-w-[80%] ${
          isUser
            ? "rounded-tr-md bg-[#fff1ed] text-[#704b58]"
            : "rounded-tl-md bg-[#f6eeec] text-[#5c4f63]"
        }`}
      >
        <p className="mb-2 text-xs uppercase tracking-[0.18em] text-[#a58b91]">
          {isUser ? "User" : isMock ? "AI · Mock" : "AI"}
        </p>
        <p className="whitespace-pre-wrap">{content}</p>
      </div>
    </div>
  );
}
