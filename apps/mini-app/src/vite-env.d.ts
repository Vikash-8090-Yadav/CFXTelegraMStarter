/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_GREETING_CONTRACT_ADDRESS: string;
  readonly VITE_ESPACE_CHAIN_ID: string;
  readonly VITE_ESPACE_RPC_URL: string;
  readonly VITE_WALLETCONNECT_PROJECT_ID: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
