import hre from "hardhat";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying CertiChain with account:", deployer.address);

  const CertiChain = await hre.ethers.getContractFactory("CertiChain");
  const certiChain = await CertiChain.deploy();
  await certiChain.waitForDeployment();

  const contractAddress = await certiChain.getAddress();
  console.log("CertiChain deployed successfully to:", contractAddress);

  // Deploy artifact export for backend and frontend
  const artifactPath = path.join(__dirname, "../artifacts/contracts/CertiChain.sol/CertiChain.json");
  let artifact = {};
  if (fs.existsSync(artifactPath)) {
    artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
  }

  const deploymentData = {
    address: contractAddress,
    deployer: deployer.address,
    network: hre.network.name,
    chainId: (await hre.ethers.provider.getNetwork()).chainId.toString(),
    abi: artifact.abi || [],
    deployedAt: new Date().toISOString(),
  };

  const outputDir = path.join(__dirname, "../deployments");
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  fs.writeFileSync(
    path.join(outputDir, "localhost.json"),
    JSON.stringify(deploymentData, null, 2)
  );
  console.log("Saved deployment artifact to blockchain/deployments/localhost.json");

  // Also write to backend config directory
  const backendConfigDir = path.join(__dirname, "../../backend/config");
  if (!fs.existsSync(backendConfigDir)) {
    fs.mkdirSync(backendConfigDir, { recursive: true });
  }
  fs.writeFileSync(
    path.join(backendConfigDir, "contractDeployment.json"),
    JSON.stringify(deploymentData, null, 2)
  );

  return contractAddress;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
