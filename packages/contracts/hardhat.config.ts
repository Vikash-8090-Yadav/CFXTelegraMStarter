import { HardhatUserConfig } from 'hardhat/config';
import '@nomicfoundation/hardhat-toolbox';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const privateKey = process.env.DEPLOYER_PRIVATE_KEY;

const config: HardhatUserConfig = {
  solidity: '0.8.24',
  networks: {
    espaceTestnet: {
      url: process.env.ESPACE_RPC_URL ?? 'https://evmtestnet.confluxrpc.com',
      chainId: 71,
      accounts: privateKey ? [privateKey] : [],
    },
    espaceMainnet: {
      url: 'https://evm.confluxrpc.com',
      chainId: 1030,
      accounts: privateKey ? [privateKey] : [],
    },
  },
};

export default config;
