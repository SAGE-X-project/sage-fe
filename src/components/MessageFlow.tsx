"use client";

import { useEffect, useRef } from "react";
import { ChatMessage } from "@/types/Message";
import ChatBubble from "./ChatBubble";

interface MessageFlowProps {
  messages: ChatMessage[];
  showTypingForLatest?: boolean;
  selectedScenario?: string;
  isSageEnabled?: boolean;
}

export default function MessageFlow({
  messages,
  showTypingForLatest = true,
  selectedScenario = "accommodation",
  isSageEnabled = true,
}: MessageFlowProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // 새 메시지가 추가될 때마다 스크롤을 맨 아래로
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // 타이핑 애니메이션 중에도 스크롤 유지
  const handleTypingUpdate = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  };

  const getScenarioEmoji = () => {
    switch (selectedScenario) {
      case "accommodation":
        return "🏨";
      case "delivery":
        return "📦";
      case "payment":
        return "💰";
      default:
        return "💬";
    }
  };

  const getScenarioName = () => {
    switch (selectedScenario) {
      case "accommodation":
        return "숙소 예약";
      case "delivery":
        return "배송지 변조";
      case "payment":
        return "결제 정보 변조";
      default:
        return "시나리오";
    }
  };

  return (
    <div
      ref={scrollRef}
      className="flex flex-col overflow-y-auto w-full sage-scrollbar"
      style={{ backgroundColor: "var(--sage-bg-primary)" }}
    >
      {messages.length === 0 ? (
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="text-center py-8 md:py-16 max-w-2xl">
            <div className="text-5xl md:text-6xl mb-4">{getScenarioEmoji()}</div>
            <h2 className="text-xl md:text-2xl font-bold mb-3" style={{ color: "var(--sage-text-primary)" }}>
              SAGE 데모에 오신 것을 환영합니다
            </h2>
            <p className="text-sm md:text-base mb-6" style={{ color: "var(--sage-text-tertiary)" }}>
              현재 선택된 시나리오: <strong>{getScenarioName()}</strong>
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 text-left">
              <div className="p-3 md:p-4 rounded-lg" style={{ backgroundColor: "var(--sage-bg-secondary)" }}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-lg md:text-xl">🛡️</span>
                  <span className="text-xs md:text-sm font-semibold" style={{ color: "var(--sage-primary-700)" }}>
                    SAGE 프로토콜
                  </span>
                </div>
                <p className="text-xs md:text-sm" style={{ color: "var(--sage-text-secondary)" }}>
                  {isSageEnabled
                    ? "활성화 상태 - 메시지가 보호됩니다"
                    : "비활성화 상태 - 변조 공격에 취약합니다"}
                </p>
              </div>
              <div className="p-3 md:p-4 rounded-lg" style={{ backgroundColor: "var(--sage-bg-secondary)" }}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-lg md:text-xl">💡</span>
                  <span className="text-xs md:text-sm font-semibold" style={{ color: "var(--sage-primary-700)" }}>
                    사용 팁
                  </span>
                </div>
                <p className="text-xs md:text-sm" style={{ color: "var(--sage-text-secondary)" }}>
                  Tab 키를 눌러 예제 메시지를 자동 입력할 수 있습니다
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        messages.map((message, index) => (
          <ChatBubble
            key={message.id}
            message={message}
            isLatest={index === messages.length - 1}
            showTyping={showTypingForLatest && index === messages.length - 1}
            onTypingUpdate={handleTypingUpdate}
          />
        ))
      )}
    </div>
  );
}
