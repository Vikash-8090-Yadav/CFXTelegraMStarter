import { Router } from 'express';
import { createPublicClient, http } from 'viem';
import { GREETING_ABI, confluxESpaceTestnet } from '@cfx/shared';
import {
  createSessionToken,
  optionalTelegramAuthMiddleware,
  telegramAuthMiddleware,
  type AuthenticatedRequest,
} from '../middleware/auth.js';
import {
  createWalletChallenge,
  getLinkedWallet,
  linkTelegramToWallet,
  verifyWalletSignature,
} from '../services/wallet.js';

const router = Router();
const contractAddress = process.env.GREETING_CONTRACT_ADDRESS as `0x${string}` | undefined;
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

router.get('/health', (_req, res) => {
  res.json({ ok: true, chainId, contractConfigured: Boolean(contractAddress) });
});

router.get('/me', telegramAuthMiddleware, (req: AuthenticatedRequest, res) => {
  const user = req.telegramUser;
  if (!user) {
    res.status(401).json({ error: 'Telegram user not found in init data' });
    return;
  }

  const linkedWallet = getLinkedWallet(user.id);
  const token = createSessionToken({
    telegramUserId: user.id,
    walletAddress: linkedWallet,
  });

  res.json({
    user,
    linkedWallet,
    token,
  });
});

router.post('/wallet/challenge', (req, res) => {
  const { address } = req.body as { address?: string };
  if (!address) {
    res.status(400).json({ error: 'address is required' });
    return;
  }

  const challenge = createWalletChallenge(address);
  res.json(challenge);
});

router.post('/wallet/verify', optionalTelegramAuthMiddleware, async (req: AuthenticatedRequest, res) => {
  const { address, signature, message } = req.body as {
    address?: string;
    signature?: string;
    message?: string;
  };

  if (!address || !signature || !message) {
    res.status(400).json({ error: 'address, signature, and message are required' });
    return;
  }

  const valid = await verifyWalletSignature({
    address,
    message,
    signature: signature as `0x${string}`,
  });

  if (!valid) {
    res.status(401).json({ error: 'Invalid wallet signature' });
    return;
  }

  if (req.telegramUser) {
    linkTelegramToWallet(req.telegramUser.id, address);
  }

  const token = createSessionToken({
    telegramUserId: req.telegramUser?.id,
    walletAddress: address.toLowerCase(),
  });

  res.json({
    address: address.toLowerCase(),
    token,
    linkedTelegramUserId: req.telegramUser?.id,
  });
});

router.get('/contract/greeting', async (_req, res) => {
  if (!contractAddress) {
    res.status(503).json({ error: 'GREETING_CONTRACT_ADDRESS is not configured' });
    return;
  }

  try {
    const [greeting, owner] = await Promise.all([
      publicClient.readContract({
        address: contractAddress,
        abi: GREETING_ABI,
        functionName: 'greeting',
      }),
      publicClient.readContract({
        address: contractAddress,
        abi: GREETING_ABI,
        functionName: 'owner',
      }),
    ]);

    res.json({ greeting, owner, contractAddress });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to read contract',
      details: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export default router;
