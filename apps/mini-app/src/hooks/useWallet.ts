import { useCallback, useState } from 'react';
import { useAccount, useConnect, useDisconnect, useSignMessage, useWriteContract } from 'wagmi';
import { GREETING_ABI } from '@cfx/shared';
import { API_URL, GREETING_CONTRACT_ADDRESS } from '../config';

interface ContractState {
  greeting: string;
  owner: string;
  contractAddress: string;
}

export function useWalletAuth(initData: string) {
  const { address, isConnected } = useAccount();
  const { connect, connectors, isPending: isConnecting } = useConnect();
  const { disconnect } = useDisconnect();
  const { signMessageAsync } = useSignMessage();
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const connectWallet = useCallback(async () => {
    const connector = connectors[0];
    if (!connector) return;
    connect({ connector });
  }, [connect, connectors]);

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
        throw new Error('Failed to request auth challenge');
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
      setAuthError(error instanceof Error ? error.message : 'Authentication failed');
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
      const res = await fetch(`${API_URL}/api/contract/greeting`);
      if (!res.ok) {
        const body = (await res.json()) as { error?: string };
        throw new Error(body.error ?? 'Failed to load contract');
      }
      const data = (await res.json()) as ContractState;
      setContractState(data);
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
