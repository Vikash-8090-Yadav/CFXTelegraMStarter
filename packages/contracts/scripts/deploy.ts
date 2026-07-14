import { ethers } from 'hardhat';
import * as fs from 'fs';
import * as path from 'path';

async function main() {
  const initialGreeting = 'Hello from CFX Telegram Starter!';
  const Greeting = await ethers.getContractFactory('Greeting');
  const greeting = await Greeting.deploy(initialGreeting);
  await greeting.waitForDeployment();

  const address = await greeting.getAddress();
  console.log('Greeting deployed to:', address);

  const deploymentsDir = path.join(__dirname, '../deployments');
  fs.mkdirSync(deploymentsDir, { recursive: true });
  fs.writeFileSync(
    path.join(deploymentsDir, 'espaceTestnet.json'),
    JSON.stringify({ Greeting: address, chainId: 71 }, null, 2),
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
