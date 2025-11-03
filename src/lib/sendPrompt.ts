import { PromptRequest, PromptResponse } from "@/types/api";

export interface SendPromptOptions {
  sageEnabled?: boolean;
  hpkeEnabled?: boolean;
  scenario?: "accommodation" | "delivery" | "payment" | "medical";
  conversationId?: string;
  metadata?: {
    userId?: string;
    sessionId?: string;
  };
}

// Root Agent Message format (matching types.AgentMessage in Go backend)
interface AgentMessage {
  ID: string;
  From: string;
  To: string;
  Content: string;
  Timestamp: string;
  Type: string;
  Metadata?: Record<string, unknown>;
}

export async function sendPrompt(
  prompt: string,
  options: SendPromptOptions = {}
): Promise<PromptResponse> {
  try {
    // Root Agent URL from environment (default to localhost:18080)
    const rootAgentUrl = process.env.NEXT_PUBLIC_ROOT_AGENT_URL || "http://localhost:18080";

    console.log(`Sending request directly to Root Agent: ${rootAgentUrl}/process`);

    // Build AgentMessage (matching Root Agent's expected format)
    const agentMessage: AgentMessage = {
      ID: `fe-${Date.now()}`,
      From: "sage-fe",
      To: "root",
      Content: prompt,
      Timestamp: new Date().toISOString(),
      Type: "request",
      Metadata: {
        scenario: options.scenario,
        sageEnabled: options.sageEnabled ?? true,
        hpkeEnabled: options.hpkeEnabled ?? false,
        conversationId: options.conversationId,
        ...options.metadata,
      },
    };

    console.log("AgentMessage:", agentMessage);

    // Prepare headers (matching Root Agent's expectations)
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      // Always send X-SAGE-Enabled header to control per-request behavior
      "X-SAGE-Enabled": (options.sageEnabled ?? true) ? "true" : "false",
    };

    // Note: X-SAGE-Enabled is now always sent (moved above)

    if (options.hpkeEnabled !== undefined) {
      headers["X-HPKE-Enabled"] = options.hpkeEnabled ? "true" : "false";
    }

    if (options.scenario) {
      headers["X-Scenario"] = options.scenario;
    }

    if (options.conversationId) {
      headers["X-Conversation-ID"] = options.conversationId;
      headers["X-SAGE-Context-ID"] = options.conversationId;
    }

    const res = await fetch(`${rootAgentUrl}/process`, {
      method: "POST",
      headers,
      body: JSON.stringify(agentMessage),
    });

    console.log("Response status:", res.status);

    if (!res.ok) {
      const errorText = await res.text();
      console.error("Error response:", errorText);

      throw new Error(`Root Agent error (${res.status}): ${errorText}`);
    }

    // Root Agent returns AgentMessage directly
    const agentResponse: AgentMessage = await res.json();
    console.log("Root Agent Response:", agentResponse);

    // Convert to PromptResponse format for frontend compatibility
    const promptResponse: PromptResponse = {
      response: agentResponse.Content,
      sageVerification: {
        enabled: options.sageEnabled ?? true,
        verified: res.status === 200,
        timestamp: agentResponse.Timestamp,
        agentDID: agentResponse.From,
      },
    };

    return promptResponse;
  } catch (error) {
    console.error("Error in sendPrompt:", error);

    if (error instanceof TypeError && error.message.includes("fetch")) {
      throw new Error(
        "Root Agent에 연결할 수 없습니다. Root Agent가 실행 중인지 확인해주세요. (포트 18080)"
      );
    }

    throw error;
  }
}

// Utility function to extract text response
export function extractTextResponse(response: PromptResponse): string {
  if (response.error) {
    throw new Error(response.error);
  }
  
  return (
    response.response ||
    response.result ||
    response.message ||
    response.text ||
    JSON.stringify(response)
  );
}
