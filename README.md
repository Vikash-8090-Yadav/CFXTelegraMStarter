# CFX Telegram Starter

A production-ready starter for building **Conflux (CFX) Telegram Mini Apps** with wallet auth, smart contract integration, and a mobile-first UI.

## Includes

| Feature | Stack |
|--------|--------|
| **Telegram SDK** | `@twa-dev/sdk`, init data validation via `@tma.js/init-data-node` |
| **Wallet auth** | wagmi + viem on Conflux eSpace, sign-in-with-message flow |
| **Smart contract integration** | Hardhat + sample `Greeting` contract on eSpace testnet |
| **Backend** | Express API with Telegram + wallet session endpoints |
| **Mini App UI** | React 19 + Vite, Telegram theme-aware components |
| **Mobile optimized setup** | Safe-area insets, `100dvh`, touch-friendly controls, responsive grid |

## Project structure

```
CFXTelegraMStarter/
├── apps/
│   ├── mini-app/     # Telegram Mini App (React + Vite)
│   └── api/          # Backend API (Express)
├── packages/
│   ├── contracts/    # Hardhat + Greeting.sol
│   └── shared/       # Shared types, ABI, chain config
└── .env.example
```

## Quick start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Set at minimum:

- `TELEGRAM_BOT_TOKEN` — from [@BotFather](https://t.me/BotFather)
- `JWT_SECRET` — random string for session tokens
- `DEPLOYER_PRIVATE_KEY` — for contract deploy (testnet CFX required)

### 3. Deploy the sample contract

Get testnet CFX from the [eSpace faucet](https://efaucet.confluxnetwork.org/), then:

```bash
npm run contracts:deploy
```

Copy the deployed address into `.env`:

```
GREETING_CONTRACT_ADDRESS=0x...
VITE_GREETING_CONTRACT_ADDRESS=0x...
```

### 4. Run locally

In separate terminals:

```bash
npm run dev:api
npm run dev:mini-app
```

- API: http://localhost:3001
- Mini App: http://localhost:5173

### 5. Connect to Telegram

1. Create a bot with [@BotFather](https://t.me/BotFather)
2. Set the Mini App URL: `/newapp` → point to your hosted frontend (use [ngrok](https://ngrok.com/) for local dev)
3. Open the bot and launch the Mini App

## API endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/me` | Validate Telegram init data, return user + session |
| `POST` | `/api/wallet/challenge` | Request sign-in message nonce |
| `POST` | `/api/wallet/verify` | Verify wallet signature, link to Telegram user |
| `GET` | `/api/contract/greeting` | Read on-chain greeting from deployed contract |

## Wallet setup

The Mini App targets **Conflux eSpace** (EVM-compatible, chain ID `71` testnet / `1030` mainnet).

Users can connect via:

- **MetaMask** — add Conflux eSpace network ([chainlist](https://chainlist.org/?search=conflux))
- **Fluent Wallet** — enable eSpace in wallet settings

Inside Telegram's in-app browser, injected wallets work when the user has the wallet app/browser extension available.

## Telegram compliance note

Telegram's [blockchain guidelines](https://core.telegram.org/bots/blockchain-guidelines) require Mini Apps distributed through Telegram to use **TON** for on-chain assets. This starter uses **Conflux eSpace** as the default chain — suitable for:

- Standalone Conflux dApps opened via direct link
- Private / enterprise bots
- Development before TON migration

Review Telegram's terms before publishing a public Conflux Mini App on Telegram.

## Scripts

```bash
npm run dev:mini-app       # Start frontend
npm run dev:api            # Start backend
npm run contracts:compile  # Compile contracts
npm run contracts:deploy   # Deploy to eSpace testnet
npm run build              # Build all workspaces
```

## License

MIT — see [LICENSE](./LICENSE).
