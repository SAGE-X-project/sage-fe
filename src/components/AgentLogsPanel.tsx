"use client";

import { useState } from "react";
import AgentLog from "./AgentLog";
import AgentFlowVisualization from "./AgentFlowVisualization";
import { AgentLog as AgentLogType, AgentFlowStep } from "@/types/agent";

interface AgentLogsPanelProps {
  logs: AgentLogType[];
  flowSteps: AgentFlowStep[];
  isOpen: boolean;
  onClose: () => void;
}

export default function AgentLogsPanel({
  logs,
  flowSteps,
  isOpen,
  onClose,
}: AgentLogsPanelProps) {
  const [activeTab, setActiveTab] = useState<"flow" | "logs">("flow");

  if (!isOpen) return null;

  return (
    <>
      {/* Mobile Overlay */}
      <div
        className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
        onClick={onClose}
      />

      {/* Panel */}
      <aside
        className="
          w-96 max-w-full border-l flex flex-col h-screen transition-all duration-300
          fixed lg:relative right-0 top-0
          z-40 lg:z-auto
        "
        style={{
          backgroundColor: "var(--sage-bg-secondary)",
          borderColor: "var(--sage-border-primary)",
        }}
      >
      {/* Header */}
      <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: "var(--sage-border-primary)" }}>
        <h2 className="sage-heading-4 flex items-center gap-2">
          <span>🤖</span>
          Agent 모니터링
        </h2>
        <button
          onClick={onClose}
          className="p-1 hover:bg-gray-100 rounded transition-colors"
          title="로그 패널 닫기"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      </div>

      {/* Tab navigation */}
      <div className="px-4 pt-4">
        <div className="flex rounded-lg p-1" style={{ backgroundColor: "var(--sage-bg-tertiary)" }}>
          <button
            onClick={() => setActiveTab("flow")}
            className={`flex-1 px-3 py-2 sage-body-small font-medium rounded-md transition-colors ${
              activeTab === "flow" ? "sage-tab-active" : "sage-tab-inactive"
            }`}
          >
            메시지 흐름
          </button>
          <button
            onClick={() => setActiveTab("logs")}
            className={`flex-1 px-3 py-2 sage-body-small font-medium rounded-md transition-colors ${
              activeTab === "logs" ? "sage-tab-active" : "sage-tab-inactive"
            }`}
          >
            상세 로그
          </button>
        </div>
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === "flow" ? (
          <AgentFlowVisualization
            flowSteps={flowSteps}
            showHeader={false}
            maxHeight="max-h-none"
          />
        ) : (
          <AgentLog logs={logs} showHeader={false} maxHeight="max-h-none" />
        )}
      </div>
    </aside>
    </>
  );
}

