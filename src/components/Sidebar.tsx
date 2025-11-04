"use client";

import { useState } from "react";
import { SCENARIO_INFO } from "@/lib/demo-data";

interface SidebarProps {
  selectedScenario: "accommodation" | "delivery" | "payment";
  onScenarioChange: (scenario: "accommodation" | "delivery" | "payment") => void;
  isSageEnabled: boolean;
  onSageToggle: () => void;
  showAgentLogs: boolean;
  onAgentLogsToggle: () => void;
  onLoadDemo: () => void;
  onClearAll: () => void;
  wsConnectionStatus: string;
  isConnected: boolean;
  onReconnect: () => void;
  showDIDVerification: boolean;
  onDIDVerificationToggle: () => void;
}

export default function Sidebar({
  selectedScenario,
  onScenarioChange,
  isSageEnabled,
  onSageToggle,
  showAgentLogs,
  onAgentLogsToggle,
  onLoadDemo,
  onClearAll,
  wsConnectionStatus,
  isConnected,
  onReconnect,
  showDIDVerification,
  onDIDVerificationToggle,
}: SidebarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg shadow-md"
        style={{ backgroundColor: "var(--sage-primary-500)" }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6 text-white"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d={isMobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"}
          />
        </svg>
      </button>

      {/* Overlay for mobile */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          w-64 border-r flex flex-col h-screen
          fixed lg:relative
          z-40 lg:z-auto
          transition-transform duration-300
          ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
        style={{
          backgroundColor: "var(--sage-bg-secondary)",
          borderColor: "var(--sage-border-primary)",
        }}
      >
        {/* Header */}
        <div className="p-4 border-b" style={{ borderColor: "var(--sage-border-primary)" }}>
          <h1 className="sage-heading-3 mb-2">🛡️ SAGE</h1>
          <p className="sage-caption" style={{ color: "var(--sage-text-tertiary)" }}>
            Multi-Agent Security
          </p>
        </div>

      {/* Main content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* WebSocket Status */}
        <div>
          <h3 className="sage-body-small font-semibold mb-2" style={{ color: "var(--sage-text-secondary)" }}>
            연결 상태
          </h3>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isConnected ? "bg-green-500" : "bg-red-500"}`} />
            <span className="sage-caption" style={{ color: "var(--sage-text-tertiary)" }}>
              {wsConnectionStatus}
            </span>
          </div>
          {!isConnected && (
            <button
              onClick={onReconnect}
              className="mt-2 text-xs underline"
              style={{ color: "var(--sage-primary-600)" }}
            >
              재연결
            </button>
          )}
        </div>

        {/* Scenario Selection */}
        <div>
          <h3 className="sage-body-small font-semibold mb-3" style={{ color: "var(--sage-text-secondary)" }}>
            시나리오 선택
          </h3>
          <div className="space-y-2">
            {(["accommodation", "delivery", "payment"] as const).map((scenario) => (
              <button
                key={scenario}
                onClick={() => onScenarioChange(scenario)}
                className={`w-full text-left p-3 rounded-lg transition-all border ${
                  selectedScenario === scenario
                    ? "border-blue-400"
                    : "border-transparent hover:bg-gray-100"
                }`}
                style={
                  selectedScenario === scenario
                    ? {
                        backgroundColor: "var(--sage-primary-50)",
                        boxShadow: "0 1px 3px rgba(37, 99, 235, 0.2)",
                      }
                    : { backgroundColor: "var(--sage-bg-primary)" }
                }
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">{SCENARIO_INFO[scenario].icon}</span>
                  <span
                    className="text-sm font-semibold"
                    style={{
                      color:
                        selectedScenario === scenario
                          ? "var(--sage-primary-700)"
                          : "var(--sage-text-primary)",
                    }}
                  >
                    {SCENARIO_INFO[scenario].title.split(" ")[0]}
                  </span>
                </div>
                <p
                  className="text-xs ml-7"
                  style={{
                    color:
                      selectedScenario === scenario
                        ? "var(--sage-primary-600)"
                        : "var(--sage-text-tertiary)",
                  }}
                >
                  {SCENARIO_INFO[scenario].title.split(" ").slice(1).join(" ")}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Scenario Details */}
        <div className="p-3 rounded-lg" style={{ backgroundColor: "var(--sage-bg-primary)", border: "1px solid var(--sage-border-primary)" }}>
          <h3 className="sage-body-small font-semibold mb-3" style={{ color: "var(--sage-text-secondary)" }}>
            시나리오 상세 정보
          </h3>
          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-2">
              <span className="text-sage-text-secondary font-semibold">Agent A:</span>
              <span className="text-sage-text-primary flex-1 text-xs">
                {SCENARIO_INFO[selectedScenario].agentA}
              </span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-sage-text-secondary font-semibold">Agent B:</span>
              <span className="text-sage-text-primary flex-1 text-xs">
                {SCENARIO_INFO[selectedScenario].agentB}
              </span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-red-500 font-semibold">⚠️ 공격:</span>
              <span className="text-sage-text-primary flex-1 text-xs">
                {SCENARIO_INFO[selectedScenario].attack}
              </span>
            </div>
            
            {/* 시나리오 플로우 */}
            {(SCENARIO_INFO[selectedScenario] as any).flow && (
              <div className="mt-4 pt-3 border-t border-sage-border-primary">
                <div className="text-sage-text-secondary font-semibold mb-2 text-xs">
                  📋 시나리오 플로우:
                </div>
                <div className="space-y-1.5 text-xs">
                  {(SCENARIO_INFO[selectedScenario] as any).flow.map((step: string, idx: number) => (
                    <div 
                      key={idx} 
                      className={`pl-2 py-1 leading-tight ${
                        step.includes('✅') ? 'text-green-600' : 
                        step.includes('❌') ? 'text-red-600' : 
                        'text-sage-text-tertiary'
                      }`}
                    >
                      {step}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* SAGE Protocol Toggle */}
        <div>
          <h3 className="sage-body-small font-semibold mb-3" style={{ color: "var(--sage-text-secondary)" }}>
            보안 설정
          </h3>
          <div className="space-y-3">
            <label className="flex items-center justify-between p-3 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors" style={{ backgroundColor: "var(--sage-bg-primary)" }}>
              <div>
                <div className="sage-body-small font-medium mb-1">
                  SAGE 프로토콜
                </div>
                <div className="sage-caption" style={{ color: "var(--sage-text-tertiary)" }}>
                  {isSageEnabled ? "메시지 보호 활성화" : "보호 비활성화"}
                </div>
              </div>
              <button
                onClick={onSageToggle}
                className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
                style={{
                  backgroundColor: isSageEnabled
                    ? "var(--sage-primary-600)"
                    : "var(--sage-gray-300)",
                }}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    isSageEnabled ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </label>

            {/* Agent Logs Toggle */}
            <label className="flex items-center justify-between p-3 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors" style={{ backgroundColor: "var(--sage-bg-primary)" }}>
              <div>
                <div className="sage-body-small font-medium mb-1">
                  Agent 로그
                </div>
                <div className="sage-caption" style={{ color: "var(--sage-text-tertiary)" }}>
                  {showAgentLogs ? "로그 패널 표시" : "로그 패널 숨김"}
                </div>
              </div>
              <button
                onClick={onAgentLogsToggle}
                className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
                style={{
                  backgroundColor: showAgentLogs
                    ? "var(--sage-primary-600)"
                    : "var(--sage-gray-300)",
                }}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    showAgentLogs ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </label>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          <button
            onClick={() => {
              onDIDVerificationToggle();
              setIsMobileMenuOpen(false);
            }}
            className={`w-full sage-btn ${
              showDIDVerification ? "sage-btn-primary" : "sage-btn-secondary"
            }`}
          >
            {showDIDVerification ? "💬 채팅 모드" : "🔍 DID 검증 (시나리오 4)"}
          </button>
          <button
            onClick={() => {
              onLoadDemo();
              setIsMobileMenuOpen(false);
            }}
            className="w-full sage-btn sage-btn-primary"
            disabled={showDIDVerification}
          >
            ▶️ 데모 실행
          </button>
          <button
            onClick={() => {
              onClearAll();
              setIsMobileMenuOpen(false);
            }}
            className="w-full sage-btn sage-btn-secondary"
            disabled={showDIDVerification}
          >
            🗑️ 초기화
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t" style={{ borderColor: "var(--sage-border-primary)" }}>
        <p className="sage-caption text-center" style={{ color: "var(--sage-text-tertiary)" }}>
          SAGE Demo v1.0
        </p>
      </div>
    </aside>
    </>
  );
}

