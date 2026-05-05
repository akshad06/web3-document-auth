const { ethers } = require("hardhat");

const main = async () => {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with", deployer.address);

  const DocumentAuth = await ethers.getContractFactory("DocumentAuth");
  const documentAuth = await DocumentAuth.deploy(deployer.address);
  await documentAuth.deployed();

  console.log("DocumentAuth deployed to", documentAuth.address);
};

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
