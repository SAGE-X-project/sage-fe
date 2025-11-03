import { createPublicClient, http, type Address } from "viem";
import { localhost, sepolia } from "viem/chains";

// Contract ABI - only the functions we need
const AGENT_REGISTRY_ABI = [
  {
    inputs: [{ name: "owner", type: "address" }],
    name: "getAgentsByOwner",
    outputs: [{ name: "", type: "bytes32[]" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "agentId", type: "bytes32" }],
    name: "getAgent",
    outputs: [
      {
        components: [
          { name: "did", type: "string" },
          { name: "name", type: "string" },
          { name: "description", type: "string" },
          { name: "endpoint", type: "string" },
          { name: "keyHashes", type: "bytes32[]" },
          { name: "capabilities", type: "string" },
          { name: "owner", type: "address" },
          { name: "registeredAt", type: "uint256" },
          { name: "updatedAt", type: "uint256" },
          { name: "active", type: "bool" },
          { name: "chainId", type: "uint256" },
          { name: "kemPublicKey", type: "bytes" },
        ],
        name: "",
        type: "tuple",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "did", type: "string" }],
    name: "getAgentByDID",
    outputs: [
      {
        components: [
          { name: "did", type: "string" },
          { name: "name", type: "string" },
          { name: "description", type: "string" },
          { name: "endpoint", type: "string" },
          { name: "keyHashes", type: "bytes32[]" },
          { name: "capabilities", type: "string" },
          { name: "owner", type: "address" },
          { name: "registeredAt", type: "uint256" },
          { name: "updatedAt", type: "uint256" },
          { name: "active", type: "bool" },
          { name: "chainId", type: "uint256" },
          { name: "kemPublicKey", type: "bytes" },
        ],
        name: "",
        type: "tuple",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
] as const;

// Agent metadata from contract
export interface BlockchainAgent {
  did: string;
  name: string;
  description: string;
  endpoint: string;
  capabilities: string;
  owner: Address;
  registeredAt: bigint;
  updatedAt: bigint;
  active: boolean;
  chainId: bigint;
  kemPublicKey: `0x${string}`;
  keyHashes: `0x${string}`[];
}

// Get blockchain client
export function getBlockchainClient() {
  const rpcUrl = process.env.NEXT_PUBLIC_ETHEREUM_RPC_URL || "http://localhost:8545";
  const chainId = parseInt(process.env.NEXT_PUBLIC_CHAIN_ID || "31337");

  const chain = chainId === 31337 ? localhost : sepolia;

  return createPublicClient({
    chain,
    transport: http(rpcUrl),
  });
}

// Get contract address from environment
export function getContractAddress(): Address {
  const address = process.env.NEXT_PUBLIC_AGENT_REGISTRY_ADDRESS;
  if (!address || address === "0x0000000000000000000000000000000000000000") {
    throw new Error("NEXT_PUBLIC_AGENT_REGISTRY_ADDRESS not configured");
  }
  return address as Address;
}

// Get all agents registered by an owner
export async function getAgentsByOwner(ownerAddress: Address): Promise<BlockchainAgent[]> {
  const client = getBlockchainClient();
  const contractAddress = getContractAddress();

  try {
    // Get agent IDs
    const agentIds = (await client.readContract({
      address: contractAddress,
      abi: AGENT_REGISTRY_ABI,
      functionName: "getAgentsByOwner",
      args: [ownerAddress],
    })) as `0x${string}`[];

    if (!agentIds || agentIds.length === 0) {
      return [];
    }

    // Get agent details for each ID
    const agents = await Promise.all(
      agentIds.map(async (agentId) => {
        const agent = (await client.readContract({
          address: contractAddress,
          abi: AGENT_REGISTRY_ABI,
          functionName: "getAgent",
          args: [agentId],
        })) as unknown as BlockchainAgent;

        return {
          did: agent.did,
          name: agent.name,
          description: agent.description,
          endpoint: agent.endpoint,
          capabilities: agent.capabilities,
          owner: agent.owner,
          registeredAt: agent.registeredAt,
          updatedAt: agent.updatedAt,
          active: agent.active,
          chainId: agent.chainId,
          kemPublicKey: agent.kemPublicKey,
          keyHashes: agent.keyHashes,
        } as BlockchainAgent;
      })
    );

    // Filter out inactive agents
    return agents.filter((agent) => agent.active);
  } catch (error) {
    console.error("Failed to fetch agents from blockchain:", error);
    return [];
  }
}

// Get all agents (query multiple known owner addresses)
export async function getAllAgents(): Promise<BlockchainAgent[]> {
  // In production, you would query events or use a subgraph
  // For MVP, we'll just return empty array and rely on manual address input
  return [];
}

// Get agent by DID
export async function getAgentByDID(did: string): Promise<BlockchainAgent | null> {
  const client = getBlockchainClient();
  const contractAddress = getContractAddress();

  try {
    const agent = (await client.readContract({
      address: contractAddress,
      abi: AGENT_REGISTRY_ABI,
      functionName: "getAgentByDID",
      args: [did],
    })) as unknown as BlockchainAgent;

    if (!agent.owner || agent.owner === "0x0000000000000000000000000000000000000000") {
      return null;
    }

    return {
      did: agent.did,
      name: agent.name,
      description: agent.description,
      endpoint: agent.endpoint,
      capabilities: agent.capabilities,
      owner: agent.owner,
      registeredAt: agent.registeredAt,
      updatedAt: agent.updatedAt,
      active: agent.active,
      chainId: agent.chainId,
      kemPublicKey: agent.kemPublicKey,
      keyHashes: agent.keyHashes,
    } as BlockchainAgent;
  } catch (error) {
    console.error("Failed to fetch agent by DID:", error);
    return null;
  }
}
