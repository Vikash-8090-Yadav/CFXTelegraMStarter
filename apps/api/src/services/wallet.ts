import { randomBytes } from 'crypto';
import { createPublicClient, http, verifyMessage } from 'viem';
import { buildWalletAuthMessage, confluxESpaceTestnet } from '@cfx/shared';
import type { WalletAuthChallenge } from '@cfx/shared';

const chainId = Number(process.env.ESPACE_CHAIN_ID ?? confluxESpaceTestnet.id);
const rpcUrl = process.env.ESPACE_RPC_URL ?? confluxESpaceTestnet.rpcUrls.default.http[0];

const publicClient = createPublicClient({
  chain: {
    ...confluxESpaceTestnet,
    id: chainId,
    rpcUrls: { default: { http: [rpcUrl] } },
  },
  transport: http(rpcUrl),
});

const challenges = new Map<string, WalletAuthChallenge>();
const linkedAccounts = new Map<number, string>();

export function createWalletChallenge(address: string): WalletAuthChallenge {
  const normalized = address.toLowerCase();
  const nonce = randomBytes(16).toString('hex');
  const message = buildWalletAuthMessage({ address, nonce, chainId });
  const challenge: WalletAuthChallenge = {
    nonce,
    message,
    expiresAt: Date.now() + 5 * 60 * 1000,
  };
  challenges.set(normalized, challenge);
  return challenge;
}

export async function verifyWalletSignature(params: {
  address: string;
  message: string;
  signature: `0x${string}`;
}): Promise<boolean> {
  const normalized = params.address.toLowerCase();
  const challenge = challenges.get(normalized);

  if (!challenge || challenge.message !== params.message) {
    return false;
  }

  if (Date.now() > challenge.expiresAt) {
    challenges.delete(normalized);
    return false;
  }

  const valid = await verifyMessage({
    address: params.address as `0x${string}`,
    message: params.message,
    signature: params.signature,
  });

  if (valid) {
    challenges.delete(normalized);
  }

  return valid;
}

export function linkTelegramToWallet(telegramUserId: number, walletAddress: string): void {
  linkedAccounts.set(telegramUserId, walletAddress.toLowerCase());
}

export function getLinkedWallet(telegramUserId: number): string | undefined {
  return linkedAccounts.get(telegramUserId);
}

export { publicClient };
