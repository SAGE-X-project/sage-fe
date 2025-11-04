"use client";

import { useState } from "react";

interface Agent {
  id: string;
  name: string;
  did: string | null;
  verified: boolean;
  registeredAt?: string;
  publicKey?: string;
  rating?: number;
  reviews?: number;
  description?: string;
}

const MOCK_AGENTS: Agent[] = [
  {
    id: "1",
    name: "Official Payment Agent",
    did: "did:sage:ethereum:0x487d45a678eb947bbF9d8f38a67721b13a0209BF",
    verified: true,
    registeredAt: "2025-01-15",
    publicKey: "04f3e2a1c5b6d8e9f0a1b2c3d4e5f6a7b8c9d0e1...",
    rating: 5,
    reviews: 1234,
    description: "공식 결제 처리 Agent - 안전한 블록체인 트랜잭션 지원",
  },
  {
    id: "2",
    name: "Verified Booking Agent",
    did: "did:sage:ethereum:0x1234567890abcdef1234567890abcdef12345678",
    verified: true,
    registeredAt: "2025-01-10",
    publicKey: "03ab2c4d6e8f0a2b4c6d8e0f2a4b6c8d0e2f4a6b...",
    rating: 4.8,
    reviews: 856,
    description: "신뢰할 수 있는 숙소 예약 Agent - Booking.com, Agoda 연동",
  },
  {
    id: "3",
    name: "Fake Payment Agent",
    did: null,
    verified: false,
    description: "⚠️ 블록체인에 등록되지 않은 Agent입니다",
  },
  {
    id: "4",
    name: "Suspicious Shopping Agent",
    did: null,
    verified: false,
    description: "⚠️ DID가 확인되지 않아 신뢰할 수 없습니다",
  },
];

export default function AgentVerificationPanel() {
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2" style={{ color: "var(--sage-text-primary)" }}>
          🔍 시나리오 4: Agent 신원 검증 (DID)
        </h2>
        <p className="text-sm" style={{ color: "var(--sage-text-secondary)" }}>
          블록체인 기반 DID로 신뢰할 수 있는 Agent를 식별합니다
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Agent 목록 */}
        <div>
          <h3 className="text-lg font-semibold mb-4" style={{ color: "var(--sage-text-primary)" }}>
            Agent Marketplace
          </h3>
          <div className="space-y-3">
            {MOCK_AGENTS.map((agent) => (
              <button
                key={agent.id}
                onClick={() => setSelectedAgent(agent)}
                className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                  selectedAgent?.id === agent.id
                    ? "border-blue-500 shadow-lg"
                    : "border-gray-200 hover:border-gray-300"
                }`}
                style={{
                  backgroundColor: agent.verified
                    ? "var(--sage-bg-primary)"
                    : "#fff3cd",
                }}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">
                      {agent.verified ? "✅" : "⚠️"}
                    </span>
                    <h4 className="font-semibold" style={{ color: "var(--sage-text-primary)" }}>
                      {agent.name}
                    </h4>
                  </div>
                  <span
                    className={`text-xs px-2 py-1 rounded ${
                      agent.verified
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {agent.verified ? "인증됨" : "미인증"}
                  </span>
                </div>

                {agent.verified && agent.rating && (
                  <div className="flex items-center gap-2 text-xs mb-2">
                    <span style={{ color: "var(--sage-text-tertiary)" }}>
                      ★★★★★ {agent.rating}
                    </span>
                    <span style={{ color: "var(--sage-text-tertiary)" }}>
                      ({agent.reviews?.toLocaleString()} reviews)
                    </span>
                  </div>
                )}

                <p className="text-xs" style={{ color: "var(--sage-text-tertiary)" }}>
                  {agent.description}
                </p>

                {agent.did ? (
                  <div className="mt-2 text-xs font-mono text-blue-600 truncate">
                    DID: {agent.did}
                  </div>
                ) : (
                  <div className="mt-2 text-xs text-red-600 font-semibold">
                    DID: 등록되지 않음
                  </div>
                )}

                {!agent.verified && (
                  <div className="mt-2 px-2 py-1 bg-red-50 border border-red-200 rounded text-xs text-red-700">
                    ⛔ 사용 불가 - 블록체인 검증 필요
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Agent 상세 정보 / 블록체인 검증 */}
        <div>
          <h3 className="text-lg font-semibold mb-4" style={{ color: "var(--sage-text-primary)" }}>
            블록체인 검증 결과
          </h3>

          {selectedAgent ? (
            <div className="p-4 rounded-lg border" style={{ backgroundColor: "var(--sage-bg-secondary)", borderColor: "var(--sage-border-primary)" }}>
              <h4 className="font-bold mb-4" style={{ color: "var(--sage-text-primary)" }}>
                {selectedAgent.name}
              </h4>

              {selectedAgent.verified ? (
                <>
                  {/* 블록체인 정보 */}
                  <div className="space-y-3 mb-4">
                    <div className="p-3 bg-green-50 border border-green-200 rounded">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-green-600">✅</span>
                        <span className="font-semibold text-green-700">
                          블록체인 검증 완료
                        </span>
                      </div>
                      <p className="text-xs text-green-600">
                        Ethereum Sepolia Testnet에서 확인됨
                      </p>
                    </div>

                    <div>
                      <label className="text-xs font-semibold mb-1 block" style={{ color: "var(--sage-text-secondary)" }}>
                        DID (Decentralized Identifier)
                      </label>
                      <div className="p-2 bg-gray-50 rounded font-mono text-xs break-all">
                        {selectedAgent.did}
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold mb-1 block" style={{ color: "var(--sage-text-secondary)" }}>
                        공개키 (Public Key)
                      </label>
                      <div className="p-2 bg-gray-50 rounded font-mono text-xs break-all">
                        {selectedAgent.publicKey}
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold mb-1 block" style={{ color: "var(--sage-text-secondary)" }}>
                        등록일
                      </label>
                      <div className="text-sm">
                        {selectedAgent.registeredAt}
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold mb-1 block" style={{ color: "var(--sage-text-secondary)" }}>
                        평판 (Reputation)
                      </label>
                      <div className="flex items-center gap-2">
                        <span className="text-yellow-500">★</span>
                        <span className="font-semibold">{selectedAgent.rating}</span>
                        <span className="text-xs" style={{ color: "var(--sage-text-tertiary)" }}>
                          ({selectedAgent.reviews?.toLocaleString()} reviews)
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 블록체인 탐색기 링크 */}
                  <div className="pt-3 border-t" style={{ borderColor: "var(--sage-border-primary)" }}>
                    <a
                      href={`https://sepolia.etherscan.io/address/${selectedAgent.did?.split(":").pop()}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-blue-600 hover:underline flex items-center gap-1"
                    >
                      <span>🔗</span>
                      <span>Etherscan에서 확인하기</span>
                    </a>
                  </div>

                  {/* 사용 가능 표시 */}
                  <button
                    className="w-full mt-4 py-2 rounded font-semibold text-white"
                    style={{ backgroundColor: "var(--sage-primary-600)" }}
                  >
                    ✅ 이 Agent 사용하기
                  </button>
                </>
              ) : (
                <>
                  {/* 미인증 경고 */}
                  <div className="space-y-3">
                    <div className="p-3 bg-red-50 border border-red-200 rounded">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-red-600">❌</span>
                        <span className="font-semibold text-red-700">
                          블록체인 검증 실패
                        </span>
                      </div>
                      <p className="text-xs text-red-600">
                        DID가 블록체인에 등록되지 않았습니다
                      </p>
                    </div>

                    <div className="p-3 bg-yellow-50 border border-yellow-200 rounded">
                      <div className="font-semibold text-yellow-800 mb-2 text-sm">
                        ⚠️ 보안 경고
                      </div>
                      <ul className="text-xs text-yellow-700 space-y-1 list-disc pl-4">
                        <li>이 Agent는 SAGE 네트워크에 등록되지 않았습니다</li>
                        <li>신원을 확인할 수 없어 악의적인 행동 가능</li>
                        <li>개인정보 유출 또는 자산 탈취 위험</li>
                        <li>사용을 권장하지 않습니다</li>
                      </ul>
                    </div>

                    <div>
                      <label className="text-xs font-semibold mb-1 block" style={{ color: "var(--sage-text-secondary)" }}>
                        DID 상태
                      </label>
                      <div className="p-2 bg-red-50 rounded text-sm text-red-600 font-semibold">
                        ❌ 등록되지 않음
                      </div>
                    </div>
                  </div>

                  {/* 사용 불가 표시 */}
                  <button
                    disabled
                    className="w-full mt-4 py-2 rounded font-semibold text-white bg-gray-400 cursor-not-allowed"
                  >
                    ⛔ 사용 불가
                  </button>
                </>
              )}
            </div>
          ) : (
            <div className="p-8 rounded-lg border-2 border-dashed text-center" style={{ borderColor: "var(--sage-border-primary)" }}>
              <p style={{ color: "var(--sage-text-tertiary)" }}>
                Agent를 선택하여 블록체인 검증 결과를 확인하세요
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 설명 섹션 */}
      <div className="mt-8 p-4 rounded-lg" style={{ backgroundColor: "var(--sage-bg-secondary)", border: "1px solid var(--sage-border-primary)" }}>
        <h4 className="font-semibold mb-3" style={{ color: "var(--sage-text-primary)" }}>
          💡 DID 검증이 중요한 이유
        </h4>
        <div className="space-y-2 text-sm" style={{ color: "var(--sage-text-secondary)" }}>
          <p>
            <strong>블록체인 기반 DID:</strong> Agent의 신원 정보가 블록체인에 투명하게 등록되어 있어 조작이 불가능합니다.
          </p>
          <p>
            <strong>공개키 검증:</strong> Agent의 공개키를 블록체인에서 직접 조회하여 메시지 서명을 검증할 수 있습니다.
          </p>
          <p>
            <strong>평판 시스템:</strong> 사용자들의 리뷰와 평점을 통해 신뢰할 수 있는 Agent를 쉽게 식별할 수 있습니다.
          </p>
          <p>
            <strong>악의적 Agent 차단:</strong> DID가 없거나 평판이 낮은 Agent는 사전에 차단하여 피해를 예방합니다.
          </p>
        </div>
      </div>
    </div>
  );
}

