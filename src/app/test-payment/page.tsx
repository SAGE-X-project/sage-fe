"use client";

import { useState, useEffect } from "react";
import { getAgentByDID, type BlockchainAgent } from "@/lib/blockchain";

export default function TestPaymentPage() {
  const [agent, setAgent] = useState<BlockchainAgent | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Payment form state
  const [amount, setAmount] = useState("100");
  const [currency, setCurrency] = useState("USDC");
  const [recipient, setRecipient] = useState("0x742d35Cc6634C0532925a3b8");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentResult, setPaymentResult] = useState<Record<string, unknown> | null>(null);

  const PAYMENT_AGENT_DID = "did:sage:ethereum:0xE230795E3DDef701fe38dB02D70E796d352068a0";

  useEffect(() => {
    loadAgent();
  }, []);

  async function loadAgent() {
    try {
      setIsLoading(true);
      setError(null);

      const agentData = await getAgentByDID(PAYMENT_AGENT_DID);

      if (!agentData) {
        setError("Payment Agent를 찾을 수 없습니다.");
        return;
      }

      setAgent(agentData);
    } catch (err) {
      console.error("Failed to load agent:", err);
      setError("Agent 정보 로드 실패");
    } finally {
      setIsLoading(false);
    }
  }

  async function testPayment() {
    if (!agent) return;

    try {
      setIsSubmitting(true);
      setPaymentResult(null);
      setError(null);

      const paymentRequest = {
        amount: parseFloat(amount),
        currency,
        recipient,
        from: "test-user",
        to: "payment-agent",
        description: "Test payment from frontend",
      };

      console.log("Sending payment request:", paymentRequest);

      const response = await fetch(`${agent.endpoint}/payment`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(paymentRequest),
      });

      const result = await response.json();
      console.log("Payment response:", result);

      setPaymentResult(result);

      if (!response.ok) {
        setError(`Payment failed: ${result.message || result.error}`);
      }
    } catch (err) {
      console.error("Payment error:", err);
      setError(err instanceof Error ? err.message : "Payment request failed");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Payment Agent 로딩 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            💳 Payment Agent 테스트
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            SAGE 프로토콜 기반 결제 에이전트 통신 테스트
          </p>
        </div>

        {/* Agent Info */}
        {agent && (
          <div className="sage-card p-6 mb-6">
            <h2 className="text-2xl font-bold mb-4">Agent 정보</h2>
            <div className="space-y-3">
              <div>
                <span className="font-semibold text-gray-700 dark:text-gray-300">Name:</span>{" "}
                {agent.name}
              </div>
              <div>
                <span className="font-semibold text-gray-700 dark:text-gray-300">DID:</span>{" "}
                <code className="text-sm bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                  {agent.did}
                </code>
              </div>
              <div>
                <span className="font-semibold text-gray-700 dark:text-gray-300">Endpoint:</span>{" "}
                <a
                  href={agent.endpoint}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-700 dark:text-blue-400"
                >
                  {agent.endpoint} ↗
                </a>
              </div>
              <div>
                <span className="font-semibold text-gray-700 dark:text-gray-300">Capabilities:</span>{" "}
                {agent.capabilities}
              </div>
            </div>
          </div>
        )}

        {/* Payment Form */}
        <div className="sage-card p-6 mb-6">
          <h2 className="text-2xl font-bold mb-4">결제 요청 테스트</h2>

          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                금액 (Amount)
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                placeholder="100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                통화 (Currency)
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              >
                <option value="USDC">USDC</option>
                <option value="USDT">USDT</option>
                <option value="USD">USD</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                수신자 (Recipient)
              </label>
              <input
                type="text"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                placeholder="0x..."
              />
            </div>
          </div>

          <button
            onClick={testPayment}
            disabled={isSubmitting || !agent}
            className="w-full py-3 px-6 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold transition-colors"
          >
            {isSubmitting ? "전송 중..." : "결제 요청 보내기"}
          </button>
        </div>

        {/* SAGE Info */}
        <div className="sage-card p-6 mb-6 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border border-yellow-200 dark:border-yellow-800">
          <div className="flex items-start gap-3">
            <div className="text-3xl">🛡️</div>
            <div className="flex-1">
              <h2 className="font-semibold text-yellow-900 dark:text-yellow-100 mb-1">
                SAGE 프로토콜 활성화됨
              </h2>
              <p className="text-sm text-yellow-800 dark:text-yellow-200">
                이 Payment Agent는 SAGE (Secure Agent Gateway Exchange) 프로토콜이 활성화되어 있습니다.
                모든 요청은 RFC-9421 HTTP Message Signatures를 통해 서명되어야 합니다.
              </p>
              <p className="text-sm text-yellow-800 dark:text-yellow-200 mt-2">
                현재는 서명 없이 테스트 요청을 보내므로, 서명 검증 실패 에러가 발생할 것입니다.
                이는 정상적인 동작이며, SAGE 프로토콜이 올바르게 작동하고 있음을 의미합니다.
              </p>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="sage-card p-6 mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
            <h3 className="font-semibold text-red-900 dark:text-red-100 mb-2">
              ⚠️ 에러 발생
            </h3>
            <p className="text-red-800 dark:text-red-200 text-sm">{error}</p>
          </div>
        )}

        {/* Payment Result */}
        {paymentResult && (
          <div className="sage-card p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
              📋 응답 결과
            </h3>
            <pre className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg overflow-x-auto text-sm">
              {JSON.stringify(paymentResult, null, 2)}
            </pre>

            {paymentResult.error === "signature_verification_failed" && (
              <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                <p className="text-sm text-green-800 dark:text-green-200">
                  ✅ <strong>SAGE 프로토콜이 정상적으로 작동하고 있습니다!</strong><br/>
                  Payment Agent가 서명되지 않은 요청을 올바르게 거부했습니다.
                  실제 프로덕션 환경에서는 클라이언트가 ECDSA 개인키로 요청에 서명해야 합니다.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
