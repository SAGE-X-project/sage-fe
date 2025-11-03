import registryArtifact from './AgentCardRegistry.json';

export const REGISTRY_ABI = registryArtifact.abi as const;

export const REGISTRY_ADDRESS = process.env.NEXT_PUBLIC_AGENT_REGISTRY_ADDRESS as `0x${string}`;
export const RPC_URL = process.env.NEXT_PUBLIC_ETHEREUM_RPC_URL || 'http://localhost:8545';
export const CHAIN_ID = parseInt(process.env.NEXT_PUBLIC_CHAIN_ID || '31337');

export const KEY_TYPE_NAMES = {
  0: 'ECDSA',
  1: 'Ed25519',
  2: 'X25519',
} as const;
