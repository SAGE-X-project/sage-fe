"use client";

import { ChatMessage } from "@/types/Message";
import TypingAnimation from "./TypingAnimation";

interface ChatBubbleProps {
  message: ChatMessage;
  isLatest?: boolean;
  showTyping?: boolean;
  onTypingUpdate?: () => void;
}

export default function ChatBubble({
  message,
  isLatest = false,
  showTyping = false,
  onTypingUpdate,
}: ChatBubbleProps) {
  const isUser = message.sender === "user";
  const isError = message.sender === "error";
  const isAgent = message.sender === "agent";

  const getProfileEmoji = () => {
    if (isError) return "⚠️";
    if (isUser) return "👤";
    return "🤖";
  };

  const getBackgroundColor = () => {
    if (isUser) return "transparent";
    if (isError) return "var(--sage-red-50)";
    return "var(--sage-bg-secondary)";
  };

  return (
    <div
      className="w-full py-4 md:py-6 px-3 md:px-4 hover:bg-opacity-50 transition-colors"
      style={{ backgroundColor: getBackgroundColor() }}
    >
      <div className="max-w-4xl mx-auto">
        <div className="flex gap-2 md:gap-4">
          {/* Profile Icon */}
          <div
            className="flex-shrink-0 w-7 h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center text-base md:text-lg"
            style={{
              backgroundColor: isUser
                ? "var(--sage-primary-500)"
                : isAgent
                ? "var(--sage-green-500)"
                : "var(--sage-red-500)",
            }}
          >
            <span className="filter invert brightness-200">{getProfileEmoji()}</span>
          </div>

          {/* Message Content */}
          <div className="flex-1 min-w-0">
            {/* Sender Name */}
            <div className="text-xs md:text-sm font-semibold mb-1 md:mb-2" style={{ color: "var(--sage-text-secondary)" }}>
              {message.senderName}
            </div>

            {/* Message Text */}
            <div className="text-sm md:text-base leading-relaxed" style={{ color: "var(--sage-text-primary)" }}>
              {showTyping && isLatest && !isUser ? (
                <TypingAnimation
                  text={message.content}
                  speed={20}
                  onTextUpdate={onTypingUpdate}
                />
              ) : (
                <span className="whitespace-pre-wrap break-words">{message.content}</span>
              )}
            </div>

            {/* Timestamp */}
            <div className="text-xs mt-1 md:mt-2" style={{ color: "var(--sage-text-tertiary)" }}>
              {message.timestamp.toLocaleTimeString("ko-KR", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
