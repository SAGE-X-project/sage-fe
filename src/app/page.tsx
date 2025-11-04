"use client";

import { useState } from "react";
import Sidebar from "@/components/Sidebar";
import AgentLogsPanel from "@/components/AgentLogsPanel";
import MessageFlow from "@/components/MessageFlow";
import AgentVerificationPanel from "@/components/AgentVerificationPanel";
import { sendPrompt, extractTextResponse } from "@/lib/sendPrompt";
import { ChatMessage } from "@/types/Message";
import { AgentLog as AgentLogType, AgentFlowStep } from "@/types/agent";
import { useWebSocket } from "@/hooks/useWebSocket";
import { WebSocketState } from "@/lib/websocket/types";
import { generateScenarioLogs, SCENARIO_INFO } from "@/lib/demo-data";

export default function Home() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Agent 로그 및 플로우 데이터 상태
  const [logs, setLogs] = useState<AgentLogType[]>([]);
  const [flowSteps, setFlowSteps] = useState<AgentFlowStep[]>([]);

  // WebSocket 연결 상태
  const [wsConnectionStatus, setWsConnectionStatus] =
    useState<string>("연결 대기");

  // 시나리오 및 SAGE 설정 상태
  const [selectedScenario, setSelectedScenario] = useState<
    "accommodation" | "delivery" | "payment"
  >("accommodation");
  const [isSageEnabled, setIsSageEnabled] = useState(true);
  const [showAgentLogs, setShowAgentLogs] = useState(true);
  const [showDIDVerification, setShowDIDVerification] = useState(false);

  // WebSocket 훅 사용
  const { isConnected, reconnect } = useWebSocket({
    onLog: handleWebSocketLog,
    onStateChange: handleWebSocketStateChange,
    onError: handleWebSocketError,
    autoConnect: true,
  });

  // WebSocket 이벤트 핸들러
  function handleWebSocketLog(log: AgentLogType) {
    console.log("Received WebSocket log:", log);
    setLogs((prev) => [...prev, log]);

    // Convert log to flow step
    const flowStep: AgentFlowStep = {
      id: log.messageId || `step-${Date.now()}`,
      type: log.type,
      from: log.from,
      to: log.to,
      content: log.content,
      timestamp: new Date(log.timestamp),
      icon: getIconForType(log.type),
      color: getColorForType(log.type),
      status: log.type === "error" ? "error" : "completed",
    };
    setFlowSteps((prev) => [...prev, flowStep]);
  }

  function handleWebSocketStateChange(state: WebSocketState) {
    const statusMap: Record<WebSocketState, string> = {
      [WebSocketState.CONNECTING]: "연결 중...",
      [WebSocketState.CONNECTED]: "연결됨 ✅",
      [WebSocketState.DISCONNECTED]: "연결 끊김 ❌",
      [WebSocketState.RECONNECTING]: "재연결 중... 🔄",
      [WebSocketState.ERROR]: "연결 오류 ⚠️",
    };
    setWsConnectionStatus(statusMap[state] || "알 수 없음");
  }

  function handleWebSocketError(error: string) {
    console.error("WebSocket error:", error);
    // Add error message to chat
    const errorMessage = createMessage(
      "error",
      `WebSocket 오류: ${error}`,
      "시스템"
    );
    setMessages((prev) => [...prev, errorMessage]);
  }

  const createMessage = (
    sender: "user" | "agent" | "error",
    content: string,
    senderName: string
  ): ChatMessage => ({
    id: Date.now().toString() + Math.random(),
    sender,
    senderName,
    content,
    timestamp: new Date(),
  });

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const userMsg = input;

    // 사용자 메시지 추가
    setMessages((prev) => [...prev, createMessage("user", userMsg, "사용자")]);
    setInput("");
    setIsLoading(true);

    try {
      // Send prompt with SAGE settings
      const response = await sendPrompt(userMsg, {
        sageEnabled: isSageEnabled,
        scenario: selectedScenario,
        metadata: {
          sessionId: `session-${Date.now()}`,
        },
      });

      // Extract text response
      const responseText = extractTextResponse(response);

      // 에이전트 응답 추가
      setMessages((prev) => [
        ...prev,
        createMessage(
          "agent",
          responseText,
          isSageEnabled ? "SAGE 에이전트 🛡️" : "일반 에이전트"
        ),
      ]);

      // Process logs if available
      if (response.logs && response.logs.length > 0) {
        response.logs.forEach((log) => {
          handleWebSocketLog({
            type: log.type as AgentLogType["type"],
            from: log.from,
            to: log.to,
            content: log.content,
            timestamp: log.timestamp,
            messageId: log.messageId,
            originalPrompt: log.originalPrompt,
            tamperedPrompt: log.tamperedPrompt,
          });
        });
      }

      // Display SAGE verification status if available
      if (response.sageVerification) {
        const verificationMessage = response.sageVerification.verified
          ? "✅ SAGE 서명 검증 성공"
          : "❌ SAGE 서명 검증 실패";

        handleWebSocketLog({
          type: "sage",
          from: "sage-verifier",
          to: "user",
          content: verificationMessage,
          timestamp: new Date().toISOString(),
        });
      }
    } catch (err) {
      // 오류 메시지 추가
      const errorMessage =
        err instanceof Error ? err.message : "알 수 없는 오류";
      setMessages((prev) => [
        ...prev,
        createMessage("error", errorMessage, "시스템"),
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // 타입별 아이콘 반환
  const getIconForType = (type: string): string => {
    switch (type) {
      case "routing":
        return "🧠";
      case "planning":
        return "✈️";
      case "ordering":
        return "🛒";
      case "gateway":
        return "🚪";
      case "sage":
        return "🛡️";
      case "error":
        return "❌";
      default:
        return "📝";
    }
  };

  // 타입별 색상 반환
  const getColorForType = (type: string): string => {
    switch (type) {
      case "routing":
        return "sage-agent-routing";
      case "planning":
        return "sage-agent-planning";
      case "ordering":
        return "sage-agent-ordering";
      case "gateway":
        return "sage-agent-gateway";
      case "sage":
        return "sage-agent-sage";
      case "error":
        return "sage-badge-error";
      default:
        return "sage-agent-badge";
    }
  };

  // 시나리오별 데모 데이터 생성 (demo-data.ts로 이동됨)
  const getScenarioData = generateScenarioLogs;

  // 데모 데이터 로드
  const loadDemoData = () => {
    const demoLogs = getScenarioData(selectedScenario, isSageEnabled);

    const demoFlowSteps: AgentFlowStep[] = demoLogs.map((log) => ({
      id: log.messageId || `step-${Math.random()}`,
      type: log.type,
      from: log.from,
      to: log.to,
      content: log.content,
      timestamp: new Date(log.timestamp),
      icon: getIconForType(log.type),
      color: getColorForType(log.type),
      status: log.type === "error" ? "error" : "completed",
    }));

    setLogs(demoLogs);
    setFlowSteps(demoFlowSteps);
  };

  const handleClearAll = () => {
    setMessages([]);
    setLogs([]);
    setFlowSteps([]);
  };

  const handleScenarioChange = (
    scenario: "accommodation" | "delivery" | "payment"
  ) => {
    setSelectedScenario(scenario);
    setLogs([]);
    setFlowSteps([]);
  };

  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{ backgroundColor: "var(--sage-bg-primary)" }}
    >
      {/* Left Sidebar */}
      <Sidebar
        selectedScenario={selectedScenario}
        onScenarioChange={handleScenarioChange}
        isSageEnabled={isSageEnabled}
        onSageToggle={() => setIsSageEnabled(!isSageEnabled)}
        showAgentLogs={showAgentLogs}
        onAgentLogsToggle={() => setShowAgentLogs(!showAgentLogs)}
        onLoadDemo={loadDemoData}
        onClearAll={handleClearAll}
        wsConnectionStatus={wsConnectionStatus}
        isConnected={isConnected}
        onReconnect={reconnect}
        showDIDVerification={showDIDVerification}
        onDIDVerificationToggle={() => {
          setShowDIDVerification(!showDIDVerification);
          if (!showDIDVerification) {
            setShowAgentLogs(false);
          }
        }}
      />

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden lg:ml-0">
        {/* DID 검증 패널 또는 Chat Messages */}
        <div className="flex-1 overflow-hidden">
          {showDIDVerification ? (
            <div className="h-full overflow-y-auto">
              <AgentVerificationPanel />
            </div>
          ) : (
            <MessageFlow
              messages={messages}
              selectedScenario={selectedScenario}
              isSageEnabled={isSageEnabled}
            />
          )}
        </div>

        {/* Input Area - hidden in DID verification mode */}
        {!showDIDVerification && (
        <div
          className="border-t p-4 pb-safe"
          style={{
            backgroundColor: "var(--sage-bg-primary)",
            borderColor: "var(--sage-border-primary)",
          }}
        >
          <div className="max-w-4xl mx-auto">
            <div className="flex gap-2 md:gap-3 items-end">
              <div className="flex-1">
                <textarea
                  className="w-full sage-input p-2 md:p-3 resize-none text-sm md:text-base"
                  rows={1}
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value);
                    // Auto-resize textarea
                    e.target.style.height = "auto";
                    e.target.style.height = e.target.scrollHeight + "px";
                  }}
                  onKeyDown={(e) => {
                    if (
                      e.key === "Enter" &&
                      !e.shiftKey &&
                      !e.nativeEvent.isComposing
                    ) {
                      e.preventDefault();
                      handleSend();
                    } else if (e.key === "Tab" && !input.trim()) {
                      e.preventDefault();
                      const placeholderText =
                        SCENARIO_INFO[selectedScenario]?.placeholder || "";
                      setInput(placeholderText);
                    }
                  }}
                  placeholder={
                    SCENARIO_INFO[selectedScenario]?.placeholder ||
                    "메시지를 입력하세요..."
                  }
                  disabled={isLoading}
                  style={{ maxHeight: "200px" }}
                />
                <div
                  className="hidden md:block sage-caption mt-1"
                  style={{ color: "var(--sage-text-tertiary)" }}
                >
                  Tab 키를 눌러 예제 메시지 입력 | Shift+Enter로 줄바꿈
                </div>
              </div>
              <button
                className="sage-btn sage-btn-primary px-3 md:px-6 py-2 md:py-3 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 md:gap-2 h-10 md:h-12 text-sm md:text-base"
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
              >
                {isLoading ? (
                  <>
                    <span className="animate-spin text-base md:text-lg">
                      🔄
                    </span>
                    <span className="hidden md:inline">처리 중</span>
                  </>
                ) : (
                  <>
                    <span className="text-base md:text-lg">➤</span>
                    <span className="hidden sm:inline">보내기</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
        )}
      </main>

      {/* Right Agent Logs Panel - hidden in DID verification mode */}
      {!showDIDVerification && (
        <AgentLogsPanel
          logs={logs}
          flowSteps={flowSteps}
          isOpen={showAgentLogs}
          onClose={() => setShowAgentLogs(false)}
        />
      )}
    </div>
  );
}
