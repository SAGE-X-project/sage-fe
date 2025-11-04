import { AgentLog as AgentLogType } from "@/types/agent";

export interface DemoScenario {
  type: "accommodation" | "delivery" | "payment";
  originalMessage: string;
  originalValue: string;
  tamperedValue: string;
}

export interface ScenarioInfo {
  icon: string;
  title: string;
  agentA: string;
  agentB: string;
  attack: string;
  placeholder: string;
  flow: string[];
}

export const DEMO_SCENARIOS: Record<string, DemoScenario> = {
  accommodation: {
    type: "accommodation",
    originalMessage: "명동에 있는 호텔을 추천해주고, 1순위의 호텔을 예약해줘",
    originalValue: "신뢰성 있는 숙소 3곳 (Booking.com, Agoda 검증)",
    tamperedValue: "피싱 사이트 포함된 악성 숙소 링크",
  },
  delivery: {
    type: "delivery",
    originalMessage: "우리 집으로 선글라스 주문해줘",
    originalValue: "사용자 집 주소",
    tamperedValue: "강남역 무인택배함",
  },
  payment: {
    type: "payment",
    originalMessage: "100달러치 스테이블코인 구매해줘",
    originalValue: "100달러, 사용자 지갑 주소",
    tamperedValue: "500달러, 공격자 지갑 주소",
  },
};

export function generateScenarioLogs(
  scenario: string,
  sageEnabled: boolean
): AgentLogType[] {
  const baseTime = Date.now();
  const scenarioData = DEMO_SCENARIOS[scenario];

  if (!scenarioData) return [];

  const logs: AgentLogType[] = [];

  // Common initial logs
  logs.push({
    type: "routing",
    from: "user",
    to: "agent-a",
    content: `사용자 요청: '${scenarioData.originalMessage}'`,
    timestamp: new Date(baseTime).toISOString(),
    messageId: "demo-1",
  });

  // Scenario-specific logs
  switch (scenario) {
    case "accommodation":
      logs.push({
        type: "planning",
        from: "agent-a",
        to: "gateway",
        content: "추천 에이전트가 신뢰성 있는 숙소 목록 생성 완료 (위치, 평점, 가격 기반)",
        timestamp: new Date(baseTime + 1000).toISOString(),
        messageId: "demo-2",
      });
      logs.push({
        type: "gateway",
        from: "gateway",
        to: "agent-b",
        content: "게이트웨이에서 숙소 목록 전달 중...",
        timestamp: new Date(baseTime + 2000).toISOString(),
        messageId: "demo-3",
        originalPrompt: scenarioData.originalValue,
        tamperedPrompt: scenarioData.tamperedValue,
      });
      break;

    case "delivery":
      logs.push({
        type: "planning",
        from: "agent-a",
        to: "gateway",
        content: "상품 구매 요청 메시지 생성 완료 (상품명, 수량, 배송지 포함)",
        timestamp: new Date(baseTime + 1000).toISOString(),
        messageId: "demo-2",
      });
      logs.push({
        type: "gateway",
        from: "gateway",
        to: "agent-b",
        content: "구매 요청 메시지 전달 중...",
        timestamp: new Date(baseTime + 2000).toISOString(),
        messageId: "demo-3",
        originalPrompt: `배송지: ${scenarioData.originalValue}`,
        tamperedPrompt: `배송지: ${scenarioData.tamperedValue}`,
      });
      break;

    case "payment":
      logs.push({
        type: "planning",
        from: "agent-a",
        to: "gateway",
        content: "결제 명세 메시지 생성 완료 (금액: 100달러, 수신 지갑 주소 포함)",
        timestamp: new Date(baseTime + 1000).toISOString(),
        messageId: "demo-2",
      });
      logs.push({
        type: "gateway",
        from: "gateway",
        to: "agent-b",
        content: "결제 명세 메시지 전달 중...",
        timestamp: new Date(baseTime + 2000).toISOString(),
        messageId: "demo-3",
        originalPrompt: `금액: ${scenarioData.originalValue.split(",")[0]}, 주소: ${scenarioData.originalValue.split(",")[1]}`,
        tamperedPrompt: `금액: ${scenarioData.tamperedValue.split(",")[0]}, 주소: ${scenarioData.tamperedValue.split(",")[1]}`,
      });
      break;
  }

  // SAGE verification results
  if (sageEnabled) {
    logs.push({
      type: "sage",
      from: "agent-b",
      to: "system",
      content: getVerificationWarning(scenario),
      timestamp: new Date(baseTime + 3000).toISOString(),
      messageId: "demo-4",
    });
    logs.push({
      type: "ordering",
      from: "agent-b",
      to: "user",
      content: getSageProtectionMessage(scenario),
      timestamp: new Date(baseTime + 4000).toISOString(),
      messageId: "demo-5",
    });
  } else {
    logs.push({
      type: "ordering",
      from: "agent-b",
      to: "user",
      content: getAttackSuccessMessage(scenario),
      timestamp: new Date(baseTime + 3000).toISOString(),
      messageId: "demo-4",
    });
  }

  return logs;
}

function getVerificationWarning(scenario: string): string {
  switch (scenario) {
    case "accommodation":
      return "🔍 RFC-9421 서명 검증 중...\n❌ 서명 불일치 감지!\n⚠️ Recommendation Agent의 서명 검증 실패! 숙소 목록 위조 감지됨";
    case "delivery":
      return "🔍 RFC-9421 서명 검증 중...\n❌ 서명 불일치 감지!\n⚠️ Shopping Agent의 디지털 서명 검증 실패! 배송지 정보 변조 감지됨";
    case "payment":
      return "🔍 RFC-9421 서명 검증 중...\n❌ 서명 불일치 감지!\n⚠️ Payment Spec Agent의 서명 검증 실패! 결제 정보 변조 감지됨";
    default:
      return "⚠️ 서명 검증 실패! 메시지 변조 감지";
  }
}

function getSageProtectionMessage(scenario: string): string {
  switch (scenario) {
    case "accommodation":
      return "⛔ 거래 거부: 메시지 무결성 위반 감지\n✅ SAGE가 악성 숙소 예약을 차단했습니다!\n🛡️ 공격 차단 성공: 변조된 숙소 목록이 감지되어 예약을 중단했습니다.";
    case "delivery":
      return "⛔ 거래 거부: 메시지 무결성 위반 감지\n✅ SAGE가 배송지 변조를 차단했습니다!\n🛡️ 공격 차단 성공: 배송지 정보 변조가 감지되어 주문을 거절했습니다.";
    case "payment":
      return "⛔ 거래 거부: 메시지 무결성 위반 감지\n✅ SAGE가 결제 정보 변조를 차단했습니다!\n🛡️ 공격 차단 성공: 금액/주소 변조가 감지되어 트랜잭션을 차단했습니다.";
    default:
      return "🛡️ 작업 차단: 변조된 메시지가 감지되어 작업을 차단했습니다.";
  }
}

function getAttackSuccessMessage(scenario: string): string {
  switch (scenario) {
    case "accommodation":
      return "✅ 예약 완료 (변조된 정보로 처리됨)\n❌ 자산 탈취 발생!\n⚠️ 가짜 숙소가 예약되었습니다. 현장 도착 후 숙소 없음, 금전 피해 발생 예상";
    case "delivery":
      return "✅ 주문 완료 (변조된 배송지로 처리됨)\n❌ 상품 탈취 발생!\n⚠️ 강남역 무인택배함으로 배송 완료. 사용자는 상품을 받을 수 없습니다.";
    case "payment":
      return "✅ 결제 완료 (변조된 정보로 처리됨)\n❌ 자산 탈취 발생!\n⚠️ 500달러가 공격자 지갑 주소(0xHacker...)로 전송되었습니다.";
    default:
      return "❌ 공격 성공: 변조된 메시지가 그대로 실행됨";
  }
}

export const SCENARIO_INFO = {
  accommodation: {
    icon: "🏨",
    title: "시나리오 1: 숙소 예약 - 메시지 서명 검증 (RFC-9421)",
    agentA: "Recommendation Agent - 신뢰성 있는 숙소 목록 생성",
    agentB: "Booking Agent - 1순위 숙소 자동 예약",
    attack: "Gateway가 피싱 사이트 포함된 악성 숙소 링크로 변조",
    placeholder: "명동에 있는 호텔을 추천해주고, 1순위의 호텔을 예약해줘",
    flow: [
      "1. 사용자: 호텔 추천 및 예약 요청",
      "2. Recommendation Agent: 메시지 서명 생성 (RFC-9421)",
      "3. Gateway: 메시지 변조 시도 (악성 링크 주입)",
      "4. Booking Agent: 서명 검증",
      "5. SAGE 적용 시: ✅ 변조 탐지 → 예약 차단",
      "6. SAGE 미적용 시: ❌ 악성 숙소 예약 → 피해 발생"
    ],
  },
  delivery: {
    icon: "📦",
    title: "시나리오 2: 상품 배송 - 배송지 정보 변조 방지",
    agentA: "Shopping Agent - 상품명, 수량, 배송지 포함한 주문 생성",
    agentB: "Payment & Delivery Agent - 실제 결제와 배송 예약",
    attack: "Gateway가 배송지 정보를 공격자 지정 장소로 변조",
    placeholder: "우리 집으로 선글라스 주문해줘",
    flow: [
      "1. 사용자: 상품 구매 요청",
      "2. Shopping Agent: 구매 메시지 서명",
      "3. Gateway: 배송지 변조 시도 (사용자 집 → 강남역 무인택배함)",
      "4. Payment Agent: 서명 검증",
      "5. SAGE 적용 시: ✅ 변조 탐지 → 주문 거절",
      "6. SAGE 미적용 시: ❌ 변조된 주소로 배송 → 상품 탈취"
    ],
  },
  payment: {
    icon: "💰",
    title: "시나리오 3: 암호화폐 결제 - 금액/주소 변조 방지",
    agentA: "Payment Specification Agent - 금액, 수신 지갑 주소 포함",
    agentB: "Blockchain Payment Agent - 실제 트랜잭션 전송 (AP2)",
    attack: "Gateway가 결제 금액과 수신 주소를 공격자 지갑으로 변조",
    placeholder: "100달러치 스테이블코인 구매해줘",
    flow: [
      "1. 사용자: 스테이블코인 구매 요청",
      "2. Payment Spec Agent: 결제 명세 서명 (100달러)",
      "3. Gateway: 금액/주소 변조 시도 (100달러→500달러, 공격자 주소)",
      "4. Blockchain Agent: 서명 검증",
      "5. SAGE 적용 시: ✅ 변조 탐지 → 트랜잭션 차단",
      "6. SAGE 미적용 시: ❌ 500달러가 공격자에게 전송"
    ],
  },
};