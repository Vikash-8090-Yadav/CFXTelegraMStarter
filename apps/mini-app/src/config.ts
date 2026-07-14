import { confluxESpaceTestnet } from '@cfx/shared';
import { createConfig, http } from 'wagmi';
import { injected } from 'wagmi/connectors';

const chainId = Number(import.meta.env.VITE_ESPACE_CHAIN_ID ?? confluxESpaceTestnet.id);
const rpcUrl =
  import.meta.env.VITE_ESPACE_RPC_URL ?? confluxESpaceTestnet.rpcUrls.default.http[0];

export const targetChain = {
  ...confluxESpaceTestnet,
  id: chainId,
  rpcUrls: { default: { http: [rpcUrl] } },
};

export const wagmiConfig = createConfig({
  chains: [targetChain],
  connectors: [injected({ shimDisconnect: true })],
  transports: {
    [targetChain.id]: http(rpcUrl),
  },
});

export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';
export const GREETING_CONTRACT_ADDRESS = import.meta.env.VITE_GREETING_CONTRACT_ADDRESS as
  | `0x${string}`
  | undefined;
