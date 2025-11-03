"use client";

import { useState } from "react";
import { getAgentsByOwner, type BlockchainAgent } from "@/lib/blockchain";
import type { Address } from "viem";

interface AgentConnectMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAgent: (agent: BlockchainAgent) => void;
}

export default function AgentConnectMenu({
  isOpen,
  onClose,
  onSelectAgent,
}: AgentConnectMenuProps) {
  const [ownerAddress, setOwnerAddress] = useState("");
  const [agents, setAgents] = useState<BlockchainAgent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFetchAgents = async () => {
    if (!ownerAddress) {
      setError("Please enter an owner address");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const fetchedAgents = await getAgentsByOwner(ownerAddress as Address);
      setAgents(fetchedAgents);

      if (fetchedAgents.length === 0) {
        setError("No agents found for this address");
      }
    } catch (err) {
      console.error("Failed to fetch agents:", err);
      setError("Failed to fetch agents from blockchain");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAgent = (agent: BlockchainAgent) => {
    onSelectAgent(agent);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="border-b border-gray-200 dark:border-gray-700 p-4 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
            🔗 Connect to Agent
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 text-2xl leading-none"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {/* Address Input */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Enter Agent Owner Address
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={ownerAddress}
                onChange={(e) => setOwnerAddress(e.target.value)}
                placeholder="0x..."
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-gray-100"
              />
              <button
                onClick={handleFetchAgents}
                disabled={loading}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? "Loading..." : "Fetch"}
              </button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-800 dark:text-red-200 text-sm">
              {error}
            </div>
          )}

          {/* Agent List */}
          {agents.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Available Agents ({agents.length})
              </h3>
              {agents.map((agent, index) => (
                <div
                  key={index}
                  className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:border-blue-500 dark:hover:border-blue-400 transition-colors cursor-pointer"
                  onClick={() => handleSelectAgent(agent)}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-gray-100">
                        {agent.name}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {agent.description}
                      </p>
                    </div>
                    <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                      ✓ Active
                    </span>
                  </div>

                  <div className="text-xs space-y-1 text-gray-600 dark:text-gray-400">
                    <div>
                      <span className="font-medium">DID:</span>{" "}
                      <code className="bg-gray-100 dark:bg-gray-700 px-1 rounded">
                        {agent.did.substring(0, 30)}...
                      </code>
                    </div>
                    <div>
                      <span className="font-medium">Endpoint:</span>{" "}
                      {agent.endpoint}
                    </div>
                    <div>
                      <span className="font-medium">Capabilities:</span>{" "}
                      {agent.capabilities}
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                    <button className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium">
                      Connect to this Agent →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* No agents placeholder */}
          {!loading && agents.length === 0 && !error && (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              <div className="text-4xl mb-4">🔍</div>
              <p>Enter an owner address to find registered agents</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
