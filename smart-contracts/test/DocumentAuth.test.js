const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("DocumentAuth", function () {
  let documentAuth;
  let deployer;
  let issuer;
  let verifier;
  let owner;
  let validHash;
  const metadata = JSON.stringify({ title: "Diploma" });

  beforeEach(async () => {
    [deployer, issuer, verifier, owner] = await ethers.getSigners();
    const DocumentAuth = await ethers.getContractFactory("DocumentAuth");
    documentAuth = await DocumentAuth.deploy(deployer.address);
    await documentAuth.deployed();
    await documentAuth.grantRole(ethers.utils.id("ISSUER_ROLE"), issuer.address);
    await documentAuth.grantRole(ethers.utils.id("VERIFIER_ROLE"), verifier.address);
    validHash = ethers.utils.id("dummy-document");
  });

  it("registers a document and returns details", async () => {
    await documentAuth.connect(issuer).registerDocument(validHash, metadata, owner.address);
    const details = await documentAuth.getDocumentDetails(validHash);
    expect(details.owner).to.equal(owner.address);
    expect(details.revoked).to.equal(false);
  });

  it("verifies a registered document", async () => {
    await documentAuth.connect(issuer).registerDocument(validHash, metadata, owner.address);
    const isValid = await documentAuth.verifyDocument(validHash);
    expect(isValid).to.equal(true);
  });

  it("returns false for unknown document hashes", async () => {
    const unknown = ethers.utils.id("unknown");
    expect(await documentAuth.verifyDocument(unknown)).to.equal(false);
  });

  it("revokes a document when called by admin", async () => {
    await documentAuth.connect(issuer).registerDocument(validHash, metadata, owner.address);
    await documentAuth.connect(deployer).revokeDocument(validHash);
    expect(await documentAuth.verifyDocument(validHash)).to.equal(false);
  });
});
