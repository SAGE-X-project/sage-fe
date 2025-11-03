import { AgentInfo } from "@/types/agent";

export const MOCK_AGENTS: AgentInfo[] = [
  {
    id: "official-payment-agent",
    name: "Official Payment Agent",
    type: "payment",
    did: "did:sage:ethereum:0xabc123def456789012345678901234567890abcd",
    publicKey: "04f3e2a1b5c9d8e7f6a4b3c2d1e0f9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1",
    registrationDate: "2025-01-15",
    rating: 5,
    reviewCount: 1234,
    verificationStatus: "verified",
    description: "공식 결제 에이전트 - 블록체인 기반 안전한 트랜잭션 처리",
    capabilities: [
      "암호화폐 결제",
      "스테이블코인 거래",
      "RFC-9421 서명 검증",
      "HPKE 암호화 지원",
    ],
    blockchainVerified: true,
    contractAddress: "0x487d45a678eb947bbF9d8f38a67721b13a0209BF",
  },
  {
    id: "fake-payment-agent",
    name: "Fake Payment Agent",
    type: "fake",
    did: null,
    publicKey: null,
    registrationDate: null,
    rating: 0,
    reviewCount: 0,
    verificationStatus: "unverified",
    description: "미등록 에이전트 - 블록체인에 등록되지 않은 의심스러운 에이전트",
    capabilities: ["결제 처리 (검증되지 않음)"],
    blockchainVerified: false,
  },
  {
    id: "official-medical-agent",
    name: "Official Medical Agent",
    type: "medical",
    did: "did:sage:ethereum:0xdef456789012345678901234567890abcdef1234",
    publicKey: "04a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2",
    registrationDate: "2025-01-20",
    rating: 4.9,
    reviewCount: 892,
    verificationStatus: "verified",
    description: "의료 상담 에이전트 - HPKE 암호화로 민감한 건강 정보 보호",
    capabilities: [
      "의료 정보 제공",
      "건강 상담",
      "HPKE 종단간 암호화",
      "개인정보 보호",
    ],
    blockchainVerified: true,
    contractAddress: "0x487d45a678eb947bbF9d8f38a67721b13a0209BF",
  },
  {
    id: "official-planning-agent",
    name: "Official Planning Agent",
    type: "planning",
    did: "did:sage:ethereum:0x3456789012345678901234567890abcdef123456",
    publicKey: "04b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3",
    registrationDate: "2025-01-10",
    rating: 4.8,
    reviewCount: 567,
    verificationStatus: "verified",
    description: "여행 계획 에이전트 - 숙박, 항공편, 일정 최적화",
    capabilities: [
      "여행 계획 생성",
      "숙박 예약",
      "항공편 검색",
      "일정 최적화",
    ],
    blockchainVerified: true,
    contractAddress: "0x487d45a678eb947bbF9d8f38a67721b13a0209BF",
  },
];

export function getAgentById(id: string): AgentInfo | undefined {
  return MOCK_AGENTS.find((agent) => agent.id === id);
}

export function getVerifiedAgents(): AgentInfo[] {
  return MOCK_AGENTS.filter((agent) => agent.verificationStatus === "verified");
}

export function getUnverifiedAgents(): AgentInfo[] {
  return MOCK_AGENTS.filter(
    (agent) => agent.verificationStatus === "unverified"
  );
}
