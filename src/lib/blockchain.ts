import { createPublicClient, http, type Address } from "viem";
import { localhost, sepolia } from "viem/chains";
import { AgentInfo } from "@/types/agent";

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
  {
    inputs: [{ name: "keyHash", type: "bytes32" }],
    name: "getKey",
    outputs: [
      {
        components: [
          { name: "keyData", type: "bytes" },
          { name: "keyType", type: "uint8" },
          { name: "verified", type: "bool" },
          { name: "registeredAt", type: "uint256" },
        ],
        name: "",
        type: "tuple",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "agentId", type: "string" },
      { indexed: true, name: "agentAddress", type: "address" },
      { indexed: false, name: "endpoint", type: "string" },
    ],
    name: "AgentRegistered",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "agentId", type: "string" },
      { indexed: false, name: "oldEndpoint", type: "string" },
      { indexed: false, name: "newEndpoint", type: "string" },
    ],
    name: "AgentEndpointUpdated",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "agentId", type: "string" },
      { indexed: true, name: "agentAddress", type: "address" },
    ],
    name: "AgentDeactivated",
    type: "event",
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

// Key information from contract
export interface BlockchainKey {
  keyData: `0x${string}`;
  keyType: number; // 0=ECDSA, 1=Ed25519, 2=X25519
  verified: boolean;
  registeredAt: bigint;
}

export const KEY_TYPE_NAMES = {
  0: "ECDSA",
  1: "Ed25519",
  2: "X25519",
} as const;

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
  // For MVP, query known agent owner addresses
  const knownOwners: Address[] = [
    "0xE230795E3DDef701fe38dB02D70E796d352068a0", // Payment Agent
  ];

  const allAgents: BlockchainAgent[] = [];

  for (const owner of knownOwners) {
    try {
      const agents = await getAgentsByOwner(owner);
      allAgents.push(...agents);
    } catch (error) {
      console.error(`Failed to fetch agents for owner ${owner}:`, error);
    }
  }

  return allAgents;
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

// Convert BlockchainAgent to AgentInfo format for UI display
export function convertToAgentInfo(agent: BlockchainAgent): AgentInfo {
  const capabilities = agent.capabilities.split(",").filter((c) => c.length > 0);

  return {
    id: agent.did,
    name: agent.name,
    type: capabilities.includes("crypto_payment") ? "payment" : "planning",
    did: agent.did,
    publicKey: agent.kemPublicKey,
    registrationDate: new Date(Number(agent.registeredAt) * 1000).toLocaleDateString("ko-KR"),
    rating: 5.0, // Default rating for blockchain-verified agents
    reviewCount: 0, // Default review count
    verificationStatus: "verified",
    description: agent.description,
    capabilities,
    blockchainVerified: true,
    contractAddress: getContractAddress(),
  };
}

// Get all verified agents in AgentInfo format
export async function getAllVerifiedAgents(): Promise<AgentInfo[]> {
  const blockchainAgents = await getAllAgents();
  return blockchainAgents.map(convertToAgentInfo);
}

// Get key information by key hash
export async function getKeyInfo(keyHash: `0x${string}`): Promise<BlockchainKey | null> {
  const client = getBlockchainClient();
  const contractAddress = getContractAddress();

  try {
    const keyInfo = (await client.readContract({
      address: contractAddress,
      abi: AGENT_REGISTRY_ABI,
      functionName: "getKey",
      args: [keyHash],
    })) as unknown as BlockchainKey;

    return {
      keyData: keyInfo.keyData,
      keyType: keyInfo.keyType,
      verified: keyInfo.verified,
      registeredAt: keyInfo.registeredAt,
    };
  } catch (error) {
    console.error("Failed to fetch key info:", error);
    return null;
  }
}

// Get agent with all key details
export async function getAgentWithKeys(did: string) {
  const agent = await getAgentByDID(did);
  if (!agent) return null;

  const keys = await Promise.all(
    agent.keyHashes.map(async (keyHash) => {
      const keyInfo = await getKeyInfo(keyHash);
      return { keyHash, ...keyInfo };
    })
  );

  return {
    ...agent,
    keys: keys.filter((k) => k.keyData !== undefined),
  };
}

// Transaction event type
export interface AgentEvent {
  eventName: "AgentRegistered" | "AgentEndpointUpdated" | "AgentDeactivated";
  blockNumber: bigint;
  transactionHash: string;
  timestamp?: number;
  args: {
    agentId?: string;
    agentAddress?: Address;
    endpoint?: string;
    oldEndpoint?: string;
    newEndpoint?: string;
  };
}

// Get agent registration events
export async function getAgentEvents(did: string): Promise<AgentEvent[]> {
  const client = getBlockchainClient();
  const contractAddress = getContractAddress();

  try {
    // Get logs for AgentRegistered event
    const logs = await client.getLogs({
      address: contractAddress,
      event: {
        type: "event",
        name: "AgentRegistered",
        inputs: [
          { indexed: true, name: "agentId", type: "string" },
          { indexed: true, name: "agentAddress", type: "address" },
          { indexed: false, name: "endpoint", type: "string" },
        ],
      },
      args: {
        agentId: did,
      },
      fromBlock: BigInt(0),
      toBlock: "latest",
    });

    const events: AgentEvent[] = [];

    for (const log of logs) {
      // Get block to extract timestamp
      const block = await client.getBlock({ blockNumber: log.blockNumber });

      events.push({
        eventName: "AgentRegistered",
        blockNumber: log.blockNumber,
        transactionHash: log.transactionHash,
        timestamp: Number(block.timestamp),
        args: {
          agentId: log.args.agentId,
          agentAddress: log.args.agentAddress,
          endpoint: log.args.endpoint,
        },
      });
    }

    return events.sort((a, b) => Number(b.blockNumber) - Number(a.blockNumber));
  } catch (error) {
    console.error("Failed to fetch agent events:", error);
    return [];
  }
}
