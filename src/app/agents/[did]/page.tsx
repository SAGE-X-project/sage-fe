"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { getAgentWithKeys, getAgentEvents, KEY_TYPE_NAMES, type BlockchainAgent, type AgentEvent } from "@/lib/blockchain";

interface AgentWithKeys extends BlockchainAgent {
  keys: Array<{
    keyHash: string;
    keyData?: string;
    keyType?: number;
    verified?: boolean;
    registeredAt?: bigint;
  }>;
}

export default function AgentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const did = decodeURIComponent(params.did as string);

  const [agent, setAgent] = useState<AgentWithKeys | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isHealthy, setIsHealthy] = useState<boolean | null>(null);
  const [events, setEvents] = useState<AgentEvent[]>([]);

  useEffect(() => {
    loadAgentDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [did]);

  async function loadAgentDetails() {
    try {
      setIsLoading(true);
      setError(null);

      const agentData = await getAgentWithKeys(did);

      if (!agentData) {
        setError("에이전트를 찾을 수 없습니다.");
        return;
      }

      setAgent(agentData);

      // Check agent health
      checkAgentHealth(agentData.endpoint);

      // Load agent events
      loadAgentEvents(did);
    } catch (err) {
      console.error("Failed to load agent details:", err);
      setError("에이전트 정보 로드 실패");
    } finally {
      setIsLoading(false);
    }
  }

  async function loadAgentEvents(did: string) {
    try {
      const agentEvents = await getAgentEvents(did);
      setEvents(agentEvents);
    } catch (error) {
      console.error("Failed to load agent events:", error);
    }
  }

  async function checkAgentHealth(endpoint: string) {
    try {
      const response = await fetch(`${endpoint}/health`, {
        signal: AbortSignal.timeout(5000),
      });
      setIsHealthy(response.ok);
    } catch {
      setIsHealthy(false);
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">에이전트 정보 로딩 중...</p>
        </div>
      </div>
    );
  }

  if (error || !agent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="sage-card p-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
            <h2 className="text-2xl font-bold text-red-900 dark:text-red-100 mb-4">오류 발생</h2>
            <p className="text-red-800 dark:text-red-200 mb-4">{error}</p>
            <button
              onClick={() => router.back()}
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
            >
              돌아가기
            </button>
          </div>
        </div>
      </div>
    );
  }

  const capabilities = agent.capabilities.split(",").filter((c) => c.length > 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => router.back()}
            className="text-blue-600 hover:text-blue-700 mb-4 flex items-center gap-2"
          >
            ← 목록으로 돌아가기
          </button>
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                {agent.name}
              </h1>
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded-full text-sm font-medium">
                  ✅ 블록체인 검증 완료
                </span>
                {isHealthy !== null && (
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    isHealthy
                      ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                      : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                  }`}>
                    {isHealthy ? "🟢 온라인" : "🔴 오프라인"}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Basic Info */}
        <div className="sage-card p-6 mb-6">
          <h2 className="text-2xl font-bold mb-4">기본 정보</h2>
          <p className="text-gray-700 dark:text-gray-300 mb-6">{agent.description}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="font-semibold text-gray-700 dark:text-gray-300 mb-2">DID</h3>
              <code className="block text-sm bg-gray-100 dark:bg-gray-800 px-3 py-2 rounded break-all">
                {agent.did}
              </code>
            </div>
            <div>
              <h3 className="font-semibold text-gray-700 dark:text-gray-300 mb-2">소유자 주소</h3>
              <code className="block text-sm bg-gray-100 dark:bg-gray-800 px-3 py-2 rounded break-all">
                {agent.owner}
              </code>
            </div>
            <div>
              <h3 className="font-semibold text-gray-700 dark:text-gray-300 mb-2">엔드포인트</h3>
              <a
                href={agent.endpoint}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 bg-gray-100 dark:bg-gray-800 px-3 py-2 rounded break-all"
              >
                {agent.endpoint} ↗
              </a>
            </div>
            <div>
              <h3 className="font-semibold text-gray-700 dark:text-gray-300 mb-2">등록일</h3>
              <p className="text-sm bg-gray-100 dark:bg-gray-800 px-3 py-2 rounded">
                {new Date(Number(agent.registeredAt) * 1000).toLocaleString("ko-KR")}
              </p>
            </div>
          </div>
        </div>

        {/* Capabilities */}
        <div className="sage-card p-6 mb-6">
          <h2 className="text-2xl font-bold mb-4">지원 기능</h2>
          <div className="flex flex-wrap gap-2">
            {capabilities.map((cap, i) => (
              <span
                key={i}
                className="px-4 py-2 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 rounded-lg font-medium"
              >
                {cap}
              </span>
            ))}
          </div>
        </div>

        {/* Keys */}
        <div className="sage-card p-6 mb-6">
          <h2 className="text-2xl font-bold mb-4">암호화 키 정보</h2>
          <div className="space-y-4">
            {agent.keys.map((key, index) => (
              <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {key.keyType !== undefined ? KEY_TYPE_NAMES[key.keyType as keyof typeof KEY_TYPE_NAMES] : "Unknown"} 키
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      키 해시: {key.keyHash.substring(0, 20)}...
                    </p>
                  </div>
                  {key.verified && (
                    <span className="px-3 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded-full text-sm font-medium">
                      ✓ 검증됨
                    </span>
                  )}
                </div>
                <div className="space-y-2">
                  <div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">키 데이터:</span>
                    <code className="block text-xs bg-gray-100 dark:bg-gray-800 px-3 py-2 rounded mt-1 break-all">
                      {key.keyData ? `${key.keyData.substring(0, 64)}...` : "N/A"}
                    </code>
                  </div>
                  {key.registeredAt && (
                    <div>
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">등록 시간:</span>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {new Date(Number(key.registeredAt) * 1000).toLocaleString("ko-KR")}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Technical Details */}
        <div className="sage-card p-6 mb-6">
          <h2 className="text-2xl font-bold mb-4">기술 정보</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium text-gray-700 dark:text-gray-300">Chain ID:</span>
              <p className="text-gray-600 dark:text-gray-400">{agent.chainId.toString()}</p>
            </div>
            <div>
              <span className="font-medium text-gray-700 dark:text-gray-300">활성 상태:</span>
              <p className="text-gray-600 dark:text-gray-400">{agent.active ? "활성" : "비활성"}</p>
            </div>
            <div>
              <span className="font-medium text-gray-700 dark:text-gray-300">최종 업데이트:</span>
              <p className="text-gray-600 dark:text-gray-400">
                {new Date(Number(agent.updatedAt) * 1000).toLocaleString("ko-KR")}
              </p>
            </div>
            <div>
              <span className="font-medium text-gray-700 dark:text-gray-300">키 개수:</span>
              <p className="text-gray-600 dark:text-gray-400">{agent.keys.length}개</p>
            </div>
          </div>
        </div>

        {/* Transaction History */}
        <div className="sage-card p-6">
          <h2 className="text-2xl font-bold mb-4">블록체인 트랜잭션 히스토리</h2>

          {events.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <p>트랜잭션 이벤트를 불러오는 중...</p>
            </div>
          ) : (
            <div className="space-y-4">
              {events.map((event, index) => (
                <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
                        <span className="text-xl">✓</span>
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {event.eventName === "AgentRegistered" && "에이전트 등록"}
                          {event.eventName === "AgentEndpointUpdated" && "엔드포인트 업데이트"}
                          {event.eventName === "AgentDeactivated" && "에이전트 비활성화"}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          블록 #{event.blockNumber.toString()}
                          {event.timestamp && ` • ${new Date(event.timestamp * 1000).toLocaleString("ko-KR")}`}
                        </p>
                      </div>
                    </div>
                    <span className="px-3 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded-full text-xs font-medium">
                      확인됨
                    </span>
                  </div>

                  <div className="space-y-2 bg-gray-50 dark:bg-gray-800 p-3 rounded">
                    <div className="text-sm">
                      <span className="font-medium text-gray-700 dark:text-gray-300">트랜잭션 해시:</span>
                      <a
                        href={`https://etherscan.io/tx/${event.transactionHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-mono text-xs mt-1 break-all"
                      >
                        {event.transactionHash} ↗
                      </a>
                    </div>

                    {event.args.agentAddress && (
                      <div className="text-sm">
                        <span className="font-medium text-gray-700 dark:text-gray-300">에이전트 주소:</span>
                        <code className="block text-xs bg-gray-100 dark:bg-gray-900 px-2 py-1 rounded mt-1 break-all">
                          {event.args.agentAddress}
                        </code>
                      </div>
                    )}

                    {event.args.endpoint && (
                      <div className="text-sm">
                        <span className="font-medium text-gray-700 dark:text-gray-300">엔드포인트:</span>
                        <code className="block text-xs bg-gray-100 dark:bg-gray-900 px-2 py-1 rounded mt-1">
                          {event.args.endpoint}
                        </code>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
