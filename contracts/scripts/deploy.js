const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying CarbonFootprintTracker...");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", hre.ethers.formatEther(balance), "ETH");

  const CarbonTracker = await hre.ethers.getContractFactory("CarbonFootprintTracker");
  const contract = await CarbonTracker.deploy();

  await contract.waitForDeployment();
  const address = await contract.getAddress();

  console.log("✅ CarbonFootprintTracker deployed to:", address);
  console.log("\n📋 Add this to your .env files:");
  console.log(`CONTRACT_ADDRESS=${address}`);
  console.log(`VITE_CONTRACT_ADDRESS=${address}`);

  // Save ABI for frontend/backend use
  const fs = require("fs");
  const artifact = require("./artifacts/CarbonFootprintTracker.sol/CarbonFootprintTracker.json");
  
  const abiOutput = {
    address,
    abi: artifact.abi,
    network: hre.network.name,
    deployedAt: new Date().toISOString(),
  };

  fs.writeFileSync("./deployed.json", JSON.stringify(abiOutput, null, 2));
  console.log("\n📄 ABI + address saved to contracts/deployed.json");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
