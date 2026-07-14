export const confluxESpaceTestnet = {
  id: 71,
  name: 'Conflux eSpace Testnet',
  nativeCurrency: { name: 'CFX', symbol: 'CFX', decimals: 18 },
  rpcUrls: {
    default: { http: ['https://evmtestnet.confluxrpc.com'] },
  },
  blockExplorers: {
    default: { name: 'ConfluxScan', url: 'https://evmtestnet.confluxscan.org' },
  },
} as const;

export const confluxESpaceMainnet = {
  id: 1030,
  name: 'Conflux eSpace',
  nativeCurrency: { name: 'CFX', symbol: 'CFX', decimals: 18 },
  rpcUrls: {
    default: { http: ['https://evm.confluxrpc.com'] },
  },
  blockExplorers: {
    default: { name: 'ConfluxScan', url: 'https://evm.confluxscan.org' },
  },
} as const;

export interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
  is_premium?: boolean;
}

export interface WalletAuthChallenge {
  nonce: string;
  message: string;
  expiresAt: number;
}

export interface WalletAuthRequest {
  address: string;
  signature: string;
  message: string;
}

export interface AuthSession {
  telegramUserId?: number;
  walletAddress?: string;
  token: string;
}

export interface GreetingContractState {
  greeting: string;
  owner: string;
}

export const GREETING_ABI = [
  {
    inputs: [{ internalType: 'string', name: '_greeting', type: 'string' }],
    stateMutability: 'nonpayable',
    type: 'constructor',
  },
  {
    inputs: [],
    name: 'greeting',
    outputs: [{ internalType: 'string', name: '', type: 'string' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'owner',
    outputs: [{ internalType: 'address', name: '', type: 'address' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'string', name: '_greeting', type: 'string' }],
    name: 'setGreeting',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
] as const;

export function buildWalletAuthMessage(params: {
  address: string;
  nonce: string;
  chainId: number;
  appName?: string;
}): string {
  const appName = params.appName ?? 'CFX Telegram Starter';
  return `${appName} wants you to sign in with your Conflux account:

${params.address}

URI: https://cfx-telegram-starter.local
Chain ID: ${params.chainId}
Nonce: ${params.nonce}

This request will not trigger a blockchain transaction or cost any gas fees.`;
}
