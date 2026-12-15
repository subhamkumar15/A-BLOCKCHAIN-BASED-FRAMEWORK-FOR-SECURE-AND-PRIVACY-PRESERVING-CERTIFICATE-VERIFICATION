import { ethers } from 'ethers';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let provider = null;
let signer = null;
let contract = null;
let contractAddress = null;
let contractAbi = [];

export const getBlockchainConfig = () => {
  const deploymentFile = path.join(__dirname, 'contractDeployment.json');
  if (fs.existsSync(deploymentFile)) {
    try {
      const data = JSON.parse(fs.readFileSync(deploymentFile, 'utf8'));
      contractAddress = data.address;
      contractAbi = data.abi;
      return data;
    } catch (e) {
      console.warn('Could not read contractDeployment.json:', e.message);
    }
  }
  return null;
};

export const initBlockchain = async () => {
  const rpcUrl = process.env.RPC_URL || 'http://127.0.0.1:8545';
  try {
    // Quick test if node is listening
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1000);
    const testRes = await fetch(rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', method: 'eth_blockNumber', params: [], id: 1 }),
      signal: controller.signal,
    }).catch(() => null);
    clearTimeout(timeoutId);

    if (!testRes || !testRes.ok) {
      throw new Error('Local node offline');
    }

    provider = new ethers.JsonRpcProvider(rpcUrl, 31337, { staticNetwork: true });

    // Test connection
    const network = await provider.getNetwork();
    console.log(`Connected to EVM Blockchain. ChainId: ${network.chainId.toString()}`);

    // Default deployer / admin private key on Hardhat node
    const adminPrivateKey =
      process.env.ADMIN_PRIVATE_KEY ||
      '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80'; // Hardhat account #0

    signer = new ethers.Wallet(adminPrivateKey, provider);

    const deployment = getBlockchainConfig();
    if (deployment && deployment.address && deployment.abi) {
      contract = new ethers.Contract(deployment.address, deployment.abi, signer);
      console.log(`Initialized CertiChain Smart Contract at: ${deployment.address}`);
    } else {
      console.log('Contract deployment artifact not yet found. Deploying or waiting for deployment...');
    }

    return { provider, signer, contract };
  } catch (error) {
    console.log(`ℹ️  EVM node at ${rpcUrl} is not running (${error.message}). Running with cryptographic proof generation and simulated EVM transactions.`);
    return { provider: null, signer: null, contract: null };
  }
};

export const getContract = () => contract;
export const getProvider = () => provider;
export const getSigner = () => signer;
export const getContractAddress = () => contractAddress;
