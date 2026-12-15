import { expect } from "chai";
import hre from "hardhat";
const { ethers } = hre;

describe("CertiChain Smart Contract", function () {
  let certiChain;
  let admin, issuer1, issuer2, unauthorizedUser;

  beforeEach(async function () {
    [admin, issuer1, issuer2, unauthorizedUser] = await ethers.getSigners();

    const CertiChain = await ethers.getContractFactory("CertiChain");
    certiChain = await CertiChain.deploy();
    await certiChain.waitForDeployment();
  });

  describe("Deployment & Authorization", function () {
    it("should set deployer as admin and registered issuer", async function () {
      expect(await certiChain.admin()).to.equal(admin.address);
      const issuerInfo = await certiChain.issuers(admin.address);
      expect(issuerInfo.isAuthorized).to.be.true;
      expect(issuerInfo.isRegistered).to.be.true;
    });

    it("should allow admin to register and authorize new issuer", async function () {
      await expect(
        certiChain.connect(admin).registerIssuer(issuer1.address, "MIT Tech", "EDU-MIT-01")
      )
        .to.emit(certiChain, "IssuerRegistered")
        .withArgs(issuer1.address, "MIT Tech", "EDU-MIT-01", (v) => true);

      const issuerInfo = await certiChain.issuers(issuer1.address);
      expect(issuerInfo.isAuthorized).to.be.true;
      expect(issuerInfo.orgName).to.equal("MIT Tech");
    });

    it("should reject issuer registration from non-admin", async function () {
      await expect(
        certiChain.connect(unauthorizedUser).registerIssuer(issuer2.address, "Fake Org", "FAKE-01")
      ).to.be.revertedWith("CertiChain: Caller is not the protocol admin");
    });

    it("should allow admin to suspend and reinstate issuer", async function () {
      await certiChain.connect(admin).registerIssuer(issuer1.address, "MIT Tech", "EDU-MIT-01");
      await certiChain.connect(admin).setIssuerStatus(issuer1.address, false);

      const issuerInfo = await certiChain.issuers(issuer1.address);
      expect(issuerInfo.isAuthorized).to.be.false;

      // Suspended issuer cannot issue certs
      const docHash = ethers.keccak256(ethers.toUtf8Bytes("cert-doc-test"));
      await expect(
        certiChain.connect(issuer1).issueCertificate("CERT-001", docHash, "QmTest", 1700000000, 1800000000)
      ).to.be.revertedWith("CertiChain: Caller is not an authorized issuer");
    });
  });

  describe("Certificate Issuance & Verification", function () {
    const certId = "CERT-DEMO-001";
    const docHash = ethers.keccak256(ethers.toUtf8Bytes("Degree of Computer Science"));
    const metadataHash = "ipfs://QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG";
    const issueDate = Math.floor(Date.now() / 1000);
    const expiryDate = issueDate + 365 * 24 * 3600;

    beforeEach(async function () {
      await certiChain.connect(admin).registerIssuer(issuer1.address, "Stanford University", "EDU-STAN-01");
    });

    it("should issue a certificate successfully", async function () {
      await expect(
        certiChain.connect(issuer1).issueCertificate(certId, docHash, metadataHash, issueDate, expiryDate)
      )
        .to.emit(certiChain, "CertificateIssued")
        .withArgs(certId, docHash, issuer1.address, issueDate, expiryDate);

      const verifyResult = await certiChain.verifyCertificate(certId);
      expect(verifyResult.exists).to.be.true;
      expect(verifyResult.isRevoked).to.be.false;
      expect(verifyResult.documentHash).to.equal(docHash);
      expect(verifyResult.issuer).to.equal(issuer1.address);
      expect(verifyResult.isExpired).to.be.false;
    });

    it("should prevent duplicate certificate ID issuance", async function () {
      await certiChain.connect(issuer1).issueCertificate(certId, docHash, metadataHash, issueDate, expiryDate);

      const newHash = ethers.keccak256(ethers.toUtf8Bytes("Another doc"));
      await expect(
        certiChain.connect(issuer1).issueCertificate(certId, newHash, metadataHash, issueDate, expiryDate)
      ).to.be.revertedWith("Certificate with this ID already registered");
    });

    it("should allow revocation by issuing authority", async function () {
      await certiChain.connect(issuer1).issueCertificate(certId, docHash, metadataHash, issueDate, expiryDate);

      await expect(
        certiChain.connect(issuer1).revokeCertificate(certId, "Issued with incorrect student name")
      )
        .to.emit(certiChain, "CertificateRevoked")
        .withArgs(certId, issuer1.address, "Issued with incorrect student name", (v) => true);

      const verifyResult = await certiChain.verifyCertificate(certId);
      expect(verifyResult.isRevoked).to.be.true;
      expect(verifyResult.revocationReason).to.equal("Issued with incorrect student name");
    });
  });

  describe("Merkle Tree Batch Anchoring", function () {
    it("should register batch Merkle root and verify valid Merkle proof", async function () {
      await certiChain.connect(admin).registerIssuer(issuer1.address, "MIT Tech", "EDU-MIT-01");

      // Create 2 leaves
      const leafA = ethers.keccak256(ethers.toUtf8Bytes("Certificate A"));
      const leafB = ethers.keccak256(ethers.toUtf8Bytes("Certificate B"));

      // Parent root = keccak256(leafA + leafB sorted)
      let combined;
      if (leafA <= leafB) {
        combined = ethers.solidityPackedKeccak256(["bytes32", "bytes32"], [leafA, leafB]);
      } else {
        combined = ethers.solidityPackedKeccak256(["bytes32", "bytes32"], [leafB, leafA]);
      }

      await certiChain.connect(issuer1).registerBatchRoot(combined, "BATCH-2026-FALL", 2, "ipfs://QmBatch");

      const proofForA = [leafB];
      const verifyBatchRes = await certiChain.verifyBatchCertificate(combined, leafA, proofForA);

      expect(verifyBatchRes.rootExists).to.be.true;
      expect(verifyBatchRes.proofValid).to.be.true;
      expect(verifyBatchRes.issuer).to.equal(issuer1.address);
    });
  });
});
