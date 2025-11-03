"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AgentSelector from "@/components/AgentSelector";
import { AgentInfo } from "@/types/agent";
import { getAllVerifiedAgents } from "@/lib/blockchain";

export default function BlockchainAgentsPage() {
  const router = useRouter();
  const [agents, setAgents] = useState<AgentInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedAgentId, setSelectedAgentId] = useState<string | undefined>();

  useEffect(() => {
    loadBlockchainAgents();
  }, []);

  async function loadBlockchainAgents() {
    try {
      setIsLoading(true);
      setError(null);

      const verifiedAgents = await getAllVerifiedAgents();

      if (verifiedAgents.length === 0) {
        setError("블록체인에 등록된 에이전트가 없습니다.");
      } else {
        setAgents(verifiedAgents);
      }
    } catch (err) {
      console.error("Failed to load blockchain agents:", err);
      setError("블록체인 에이전트 로드 실패. 블록체인 네트워크에 연결되어 있는지 확인하세요.");
    } finally {
      setIsLoading(false);
    }
  }

  function handleSelectAgent(agentId: string) {
    setSelectedAgentId(agentId);
    // Navigate to agent detail page
    const agent = agents.find(a => a.id === agentId);
    if (agent?.did) {
      router.push(`/agents/${encodeURIComponent(agent.did)}`);
    }
  }

  function handleRefresh() {
    loadBlockchainAgents();
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                🔗 블록체인 등록 에이전트
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400">
                ERC-8004 표준으로 블록체인에 등록된 검증된 에이전트 목록
              </p>
            </div>
            <button
              onClick={handleRefresh}
              disabled={isLoading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? "🔄 로딩 중..." : "🔄 새로고침"}
            </button>
          </div>

          {/* Blockchain Info */}
          <div className="sage-card p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200 dark:border-green-800">
            <div className="flex items-start gap-3">
              <div className="text-3xl">✅</div>
              <div className="flex-1">
                <h2 className="font-semibold text-green-900 dark:text-green-100 mb-1">
                  블록체인 검증 완료
                </h2>
                <p className="text-sm text-green-800 dark:text-green-200">
                  모든 에이전트는 ERC-8004 표준에 따라 블록체인에 등록되어 있으며,
                  DID와 공개키가 검증되었습니다. Commit-Reveal 패턴을 통해 등록되어
                  front-running 공격으로부터 안전합니다.
                </p>
                <div className="mt-2 text-xs text-green-700 dark:text-green-300">
                  <div>네트워크: {process.env.NEXT_PUBLIC_CHAIN_ID === "31337" ? "Localhost" : "Unknown"}</div>
                  <div>컨트랙트: {process.env.NEXT_PUBLIC_AGENT_REGISTRY_ADDRESS || "Not configured"}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">
              블록체인에서 에이전트 정보를 가져오는 중...
            </p>
          </div>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <div className="sage-card p-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
            <div className="flex items-start gap-3">
              <div className="text-3xl">⚠️</div>
              <div className="flex-1">
                <h3 className="font-semibold text-red-900 dark:text-red-100 mb-2">
                  오류 발생
                </h3>
                <p className="text-red-800 dark:text-red-200 mb-4">{error}</p>
                <button
                  onClick={handleRefresh}
                  className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
                >
                  다시 시도
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Agents Display */}
        {!isLoading && !error && agents.length > 0 && (
          <div>
            <div className="mb-4 text-gray-600 dark:text-gray-400">
              총 {agents.length}개의 검증된 에이전트
            </div>
            <AgentSelector
              agents={agents}
              selectedAgentId={selectedAgentId}
              onSelectAgent={handleSelectAgent}
              showAll={true}
            />
          </div>
        )}

        {/* Feature Info */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="sage-card p-4">
            <div className="text-2xl mb-2">🔐</div>
            <h3 className="font-semibold mb-1">암호화 검증</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              ECDSA 및 X25519 키를 사용한 이중 검증
            </p>
          </div>
          <div className="sage-card p-4">
            <div className="text-2xl mb-2">📝</div>
            <h3 className="font-semibold mb-1">DID 기반 식별</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              탈중앙화 식별자로 에이전트 고유 신원 보장
            </p>
          </div>
          <div className="sage-card p-4">
            <div className="text-2xl mb-2">⚡</div>
            <h3 className="font-semibold mb-1">실시간 조회</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              블록체인에서 직접 최신 에이전트 정보 조회
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
