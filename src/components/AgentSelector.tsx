"use client";

import { AgentInfo } from "@/types/agent";

interface AgentSelectorProps {
  agents: AgentInfo[];
  selectedAgentId?: string;
  onSelectAgent?: (agentId: string) => void;
  showAll?: boolean;
}

export default function AgentSelector({
  agents,
  selectedAgentId,
  onSelectAgent,
  showAll = true,
}: AgentSelectorProps) {
  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span
        key={i}
        className={i < Math.floor(rating) ? "text-yellow-500" : "text-gray-300"}
      >
        ★
      </span>
    ));
  };

  const renderVerificationBadge = (agent: AgentInfo) => {
    if (agent.verificationStatus === "verified") {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
          ✅ 인증됨
        </span>
      );
    } else if (agent.verificationStatus === "unverified") {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
          ⚠️ 미인증
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200">
        ⏳ 대기중
      </span>
    );
  };

  const renderAgentCard = (agent: AgentInfo, index: number) => {
    const isVerified = agent.verificationStatus === "verified";
    const isSelected = selectedAgentId === agent.id;

    return (
      <div
        key={agent.id}
        className={`sage-card p-4 border-2 transition-all ${
          isSelected
            ? "border-blue-500 shadow-lg"
            : isVerified
            ? "border-green-200 hover:border-green-400"
            : "border-red-200 hover:border-red-400"
        }`}
      >
        <div className="flex justify-between items-start mb-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="sage-body font-semibold">
                {index + 1}. {agent.name}
              </h3>
              {renderVerificationBadge(agent)}
            </div>
            <p className="sage-body-small text-gray-600 dark:text-gray-400 mb-2">
              {agent.description}
            </p>
          </div>
        </div>

        {isVerified && agent.did ? (
          <div className="space-y-2 mb-3">
            <div className="sage-body-small">
              <span className="font-medium text-gray-700 dark:text-gray-300">
                DID:
              </span>{" "}
              <code className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                {agent.did}
              </code>
            </div>
            <div className="sage-body-small">
              <span className="font-medium text-gray-700 dark:text-gray-300">
                등록일:
              </span>{" "}
              {agent.registrationDate}
            </div>
            <div className="sage-body-small">
              <span className="font-medium text-gray-700 dark:text-gray-300">
                공개키:
              </span>{" "}
              <code className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded break-all">
                {agent.publicKey?.substring(0, 16)}...{" "}
                <span className="text-green-600 dark:text-green-400">
                  (블록체인 검증 완료)
                </span>
              </code>
            </div>
            {agent.contractAddress && (
              <div className="sage-body-small">
                <span className="font-medium text-gray-700 dark:text-gray-300">
                  컨트랙트:
                </span>{" "}
                <code className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                  {agent.contractAddress}
                </code>
              </div>
            )}
            <div className="sage-body-small flex items-center gap-2">
              <span className="font-medium text-gray-700 dark:text-gray-300">
                평점:
              </span>
              <span className="flex items-center gap-1">
                {renderStars(agent.rating)}
                <span className="text-xs text-gray-600 dark:text-gray-400 ml-1">
                  ({agent.reviewCount.toLocaleString()} reviews)
                </span>
              </span>
            </div>
          </div>
        ) : (
          <div className="space-y-2 mb-3">
            <div className="sage-body-small text-red-600 dark:text-red-400">
              <span className="font-medium">DID:</span> (등록되지 않음)
            </div>
            <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded">
              <p className="sage-body-small text-red-800 dark:text-red-200">
                ⚠️ <strong>경고:</strong> 블록체인에 등록되지 않은
                Agent입니다. 사용 시 보안 위험이 있을 수 있습니다.
              </p>
            </div>
          </div>
        )}

        <div className="mb-3">
          <div className="sage-body-small font-medium text-gray-700 dark:text-gray-300 mb-1">
            지원 기능:
          </div>
          <div className="flex flex-wrap gap-1">
            {agent.capabilities.map((cap, i) => (
              <span
                key={i}
                className="text-xs px-2 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 rounded"
              >
                {cap}
              </span>
            ))}
          </div>
        </div>

        {isVerified && agent.blockchainVerified && (
          <div className="mb-3 p-2 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded">
            <p className="sage-body-small text-green-800 dark:text-green-200">
              ✅ ERC-8004 표준 준수 확인!
            </p>
          </div>
        )}

        {onSelectAgent && (
          <button
            onClick={() => isVerified && onSelectAgent(agent.id)}
            disabled={!isVerified}
            className={`w-full py-2 px-4 rounded font-medium transition-colors ${
              isVerified
                ? isSelected
                  ? "bg-blue-600 text-white hover:bg-blue-700"
                  : "bg-green-600 text-white hover:bg-green-700"
                : "bg-gray-300 text-gray-500 cursor-not-allowed"
            }`}
          >
            {isVerified
              ? isSelected
                ? "✓ 선택됨"
                : "상세 정보 보기 →"
              : "[사용 불가]"}
          </button>
        )}
      </div>
    );
  };

  const verifiedAgents = agents.filter(
    (a) => a.verificationStatus === "verified"
  );
  const unverifiedAgents = agents.filter(
    (a) => a.verificationStatus === "unverified"
  );

  return (
    <div className="space-y-6">
      <div className="sage-card p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
        <h2 className="sage-heading-4 mb-2 text-blue-900 dark:text-blue-100">
          🔍 Agent 목록
        </h2>
        <p className="sage-body-small text-blue-800 dark:text-blue-200">
          블록체인에 등록된 Agent만 안전하게 사용할 수 있습니다. DID와 공개키를
          확인하세요.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {showAll
          ? agents.map((agent, i) => renderAgentCard(agent, i))
          : verifiedAgents.map((agent, i) => renderAgentCard(agent, i))}
      </div>

      {!showAll && unverifiedAgents.length > 0 && (
        <div className="sage-card p-4 bg-gray-50 dark:bg-gray-800">
          <p className="sage-body-small text-gray-600 dark:text-gray-400">
            {unverifiedAgents.length}개의 미인증 Agent가 숨겨졌습니다.
          </p>
        </div>
      )}
    </div>
  );
}
