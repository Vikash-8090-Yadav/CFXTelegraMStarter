import { useCallback, useState } from 'react';
import { createPublicClient, http } from 'viem';
import { useAccount, useConnect, useDisconnect, useSignMessage, useWriteContract } from 'wagmi';
import { GREETING_ABI } from '@cfx/shared';
import {
  API_URL,
  GREETING_CONTRACT_ADDRESS,
  HAS_WALLETCONNECT,
  targetChain,
} from '../config';

interface ContractState {
  greeting: string;
  owner: string;
  contractAddress: string;
}

const publicClient = createPublicClient({
  chain: targetChain,
  transport: http(targetChain.rpcUrls.default.http[0]),
});

function getConnectErrorMessage(error: unknown): string {
  if (!(error instanceof Error)) return 'Wallet connection failed';

  const message = error.message.toLowerCase();

  if (message.includes('provider not found') || message.includes('no injected')) {
    return HAS_WALLETCONNECT
      ? 'No browser wallet found. Use WalletConnect instead.'
      : 'Telegram has no MetaMask/Fluent extension. Add VITE_WALLETCONNECT_PROJECT_ID to connect from mobile.';
  }

  if (message.includes('user rejected') || message.includes('rejected the request')) {
    return 'Connection cancelled in wallet.';
  }

  return error.message;
}

function getApiErrorMessage(error: unknown): string {
  if (error instanceof TypeError && error.message.toLowerCase().includes('fetch')) {
    return `API unreachable (${API_URL}). Telegram/Vercel pe localhost kaam nahi karta — public API URL set karo (Railway/Render) aur VITE_API_URL update + redeploy karo.`;
  }
  return error instanceof Error ? error.message : 'Request failed';
}

export function useWalletAuth(initData: string) {
  const { address, isConnected } = useAccount();
  const { connectAsync, connectors, isPending: isConnecting } = useConnect();
  const { disconnect } = useDisconnect();
  const { signMessageAsync } = useSignMessage();
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const hasInjectedProvider =
    typeof window !== 'undefined' &&
    Boolean(
      (window as Window & { ethereum?: unknown; conflux?: unknown }).ethereum ||
        (window as Window & { conflux?: unknown }).conflux,
    );

  const connectWallet = useCallback(
    async (prefer: 'injected' | 'walletConnect' = 'walletConnect') => {
      setAuthError(null);

      const walletConnectConnector = connectors.find((c) => c.id === 'walletConnect');
      const injectedConnector = connectors.find((c) => c.id === 'injected');

      const primary =
        prefer === 'walletConnect'
          ? walletConnectConnector ?? injectedConnector
          : hasInjectedProvider
            ? injectedConnector ?? walletConnectConnector
            : walletConnectConnector ?? injectedConnector;

      if (!primary) {
        setAuthError(
          'No wallet connector available. Set VITE_WALLETCONNECT_PROJECT_ID in Vercel/.env and rebuild.',
        );
        return;
      }

      try {
        await connectAsync({ connector: primary });
      } catch (error) {
        if (
          primary.id === 'injected' &&
          walletConnectConnector &&
          getConnectErrorMessage(error).includes('Telegram has no')
        ) {
          try {
            await connectAsync({ connector: walletConnectConnector });
            return;
          } catch (fallbackError) {
            setAuthError(getConnectErrorMessage(fallbackError));
            return;
          }
        }

        setAuthError(getConnectErrorMessage(error));
      }
    },
    [connectAsync, connectors, hasInjectedProvider],
  );

  const authenticateWallet = useCallback(async () => {
    if (!address) return;

    setIsAuthenticating(true);
    setAuthError(null);

    try {
      const challengeRes = await fetch(`${API_URL}/api/wallet/challenge`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address }),
      });

      if (!challengeRes.ok) {
        throw new Error('Failed to request auth challenge. Is the API running and reachable?');
      }

      const challenge = (await challengeRes.json()) as { message: string };
      const signature = await signMessageAsync({ message: challenge.message });

      const verifyRes = await fetch(`${API_URL}/api/wallet/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(initData ? { Authorization: `tma ${initData}` } : {}),
        },
        body: JSON.stringify({
          address,
          signature,
          message: challenge.message,
        }),
      });

      if (!verifyRes.ok) {
        throw new Error('Wallet verification failed');
      }

      const result = (await verifyRes.json()) as { token: string };
      setSessionToken(result.token);
    } catch (error) {
      setAuthError(getApiErrorMessage(error));
    } finally {
      setIsAuthenticating(false);
    }
  }, [address, initData, signMessageAsync]);

  return {
    address,
    isConnected,
    isConnecting,
    isAuthenticating,
    authError,
    sessionToken,
    hasInjectedProvider,
    hasWalletConnect: HAS_WALLETCONNECT,
    connectWallet,
    disconnect,
    authenticateWallet,
  };
}

export function useContract() {
  const { writeContractAsync, isPending: isWriting } = useWriteContract();
  const [contractState, setContractState] = useState<ContractState | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchGreeting = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      if (!GREETING_CONTRACT_ADDRESS) {
        throw new Error('Contract address not configured');
      }

      // Read directly from Conflux RPC (no backend needed)
      const [greeting, owner] = await Promise.all([
        publicClient.readContract({
          address: GREETING_CONTRACT_ADDRESS,
          abi: GREETING_ABI,
          functionName: 'greeting',
        }),
        publicClient.readContract({
          address: GREETING_CONTRACT_ADDRESS,
          abi: GREETING_ABI,
          functionName: 'owner',
        }),
      ]);

      setContractState({
        greeting: greeting as string,
        owner: owner as string,
        contractAddress: GREETING_CONTRACT_ADDRESS,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load contract');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const setGreeting = useCallback(
    async (greeting: string) => {
      if (!GREETING_CONTRACT_ADDRESS) {
        throw new Error('Contract address not configured');
      }

      await writeContractAsync({
        address: GREETING_CONTRACT_ADDRESS,
        abi: GREETING_ABI,
        functionName: 'setGreeting',
        args: [greeting],
      });

      await fetchGreeting();
    },
    [fetchGreeting, writeContractAsync],
  );

  return {
    contractState,
    isLoading,
    isWriting,
    error,
    fetchGreeting,
    setGreeting,
    isConfigured: Boolean(GREETING_CONTRACT_ADDRESS),
  };
}
