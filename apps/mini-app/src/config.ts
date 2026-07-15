import { confluxESpaceTestnet } from '@cfx/shared';
import { createConfig, http } from 'wagmi';
import { injected, walletConnect } from 'wagmi/connectors';

const chainId = Number(import.meta.env.VITE_ESPACE_CHAIN_ID ?? confluxESpaceTestnet.id);
const rpcUrl =
  import.meta.env.VITE_ESPACE_RPC_URL ?? confluxESpaceTestnet.rpcUrls.default.http[0];
const walletConnectProjectId = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID ?? '';

export const targetChain = {
  ...confluxESpaceTestnet,
  id: chainId,
  rpcUrls: { default: { http: [rpcUrl] } },
};

const connectors = [
  injected({ shimDisconnect: true }),
  ...(walletConnectProjectId
    ? [
        walletConnect({
          projectId: walletConnectProjectId,
          metadata: {
            name: 'CFX Telegram Starter',
            description: 'Conflux Mini App wallet auth',
            url: typeof window !== 'undefined' ? window.location.origin : 'https://cfx-telegram-starter.local',
            icons: ['https://avatars.githubusercontent.com/u/37784886'],
          },
          showQrModal: true,
        }),
      ]
    : []),
];

export const wagmiConfig = createConfig({
  chains: [targetChain],
  connectors,
  transports: {
    [targetChain.id]: http(rpcUrl),
  },
});

export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';
export const GREETING_CONTRACT_ADDRESS = import.meta.env.VITE_GREETING_CONTRACT_ADDRESS as
  | `0x${string}`
  | undefined;
export const HAS_WALLETCONNECT = Boolean(walletConnectProjectId);
