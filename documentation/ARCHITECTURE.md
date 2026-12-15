# CertiChain System Architecture & Engineering Specification

## 1. Executive Summary

**CertiChain** is a decentralized, privacy-preserving digital certificate issuance, management, and verification platform. It solves the critical trilemma of **authenticity**, **privacy**, and **scalability** by combining:

1. **Ethereum-Compatible EVM Smart Contracts** for permanent, tamper-proof anchoring.
2. **Cryptographic Merkle Trees** for $O(\log N)$ bulk credential verification with single-root on-chain storage.
3. **AES-256-GCM Symmetric Encryption** for military-grade off-chain document security.
4. **Fiat-Shamir Non-Interactive Zero-Knowledge Proofs (NIZKP)** and **Range Proofs** for selective attribute disclosure without exposing Personally Identifiable Information (PII).
5. **W3C Verifiable Credentials 2.0** and **Decentralized Identifiers (DID)** compliance.

---

## 2. System Architecture Diagram

```
+-----------------------------------------------------------------------------------------+
|                                    USER INTERFACE                                       |
|  React 18 • TypeScript • Tailwind CSS • Lucide • 4 Persistent Themes • Particle Canvas  |
|  [Overview]  [Verify Portal]  [Frame Studio]  [ZKP Privacy]  [Hash Lab]  [Ledger]       |
+-----------------------------------------------------------------------------------------+
                                             |
                                  REST APIs / JSON-RPC
                                             |
+-----------------------------------------------------------------------------------------+
|                                     NODE.JS BACKEND                                     |
|  Express.js REST APIs • JWT Auth • Role-Based Access Control (Admin / Issuer / Holder)  |
|  +------------------------+  +--------------------------+  +-------------------------+  |
|  |     Crypto Service     |  |      Merkle Service      |  |       ZKP Service       |  |
|  | SHA-256 • AES-256-GCM  |  | Keccak256 Tree Generator |  | Fiat-Shamir Schnorr NIZK|  |
|  | ECDSA Secp256k1 Signs  |  | Membership Proof Engine  |  | Predicate Range Proofs  |  |
|  +------------------------+  +--------------------------+  +-------------------------+  |
+-----------------------------------------------------------------------------------------+
           |                                                      |
           v                                                      v
+-----------------------------+               +-------------------------------------------+
|      MONGODB DATABASE       |               |          ETHEREUM SMART CONTRACT          |
| • Users & Organizations     |               |             (CertiChain.sol)              |
| • Certificates & Templates  |               | • issueCertificate()                      |
| • Certificate Versions      |               | • revokeCertificate()                     |
| • Certificate Events        |               | • registerBatchRoot() (Merkle Root)       |
| • Merkle Batches & Jobs     |               | • verifyCertificate()                     |
| • Transactions & Audit Logs |               | • verifyMerkleProof()                     |
+-----------------------------+               +-------------------------------------------+
```

---

## 3. Cryptographic Pipeline

### 3.1 Document Ingestion & Hashing
1. When a certificate is issued or uploaded, its content is hashed using **SHA-256**:
   $$\text{docHash} = \text{SHA-256}(\text{payload})$$
2. The hash is unique to the document bytes; any single-bit modification causes an avalanche effect scrambling the 256 bits.

### 3.2 AES-256-GCM Off-Chain Encryption
1. Sensitive PII (holder identity, raw transcripts) is encrypted before storage:
   $$(\text{ciphertext}, \text{authTag}) = \text{AES-256-GCM}(\text{plaintext}, K, \text{IV})$$
2. Plaintext PII is never stored on the public blockchain.

### 3.3 Merkle Tree Batch Anchoring
For bulk issuance of $N$ certificates:
1. Each certificate leaf $L_i = \text{Keccak256}(\text{certId} \mathbin{\Vert} \text{docHash})$.
2. Leaves are pairwise hashed in lexicographical order:
   $$H(A, B) = \text{Keccak256}(\min(A, B) \mathbin{\Vert} \max(A, B))$$
3. Only the single 32-byte Merkle Root $R$ is anchored in `CertiChain.sol` via `registerBatchRoot()`.
4. Verification of leaf $L_i$ takes $O(\log N)$ storage and gas.

### 3.4 Zero-Knowledge Proof (ZKP) Selective Disclosure
1. For secret attribute $s$, the prover generates commitment $C = \text{Keccak256}(s \mathbin{\Vert} r)$.
2. Prover picks random nonce $v$, computes announcement $R = \text{Hash}(v)$.
3. Fiat-Shamir challenge $e = \text{Hash}(C \mathbin{\Vert} R \mathbin{\Vert} \text{context})$.
4. Response $z = v + e \cdot (s + r) \pmod N$.
5. Verifier checks proof validity against registered blockchain hash. 0 bytes of PII are revealed to the verifier.

---

## 4. Smart Contract Specification (`CertiChain.sol`)

- **Solidity Version:** `^0.8.24`
- **Compiler Optimizer:** Enabled, 200 runs
- **Primary Methods:**
  - `registerIssuer(address _issuer, string _orgName, string _licenseNumber)`
  - `setIssuerStatus(address _issuer, bool _isAuthorized)`
  - `issueCertificate(string _certId, bytes32 _documentHash, string _metadataHash, uint256 _issueDate, uint256 _expiryDate)`
  - `revokeCertificate(string _certId, string _reason)`
  - `registerBatchRoot(bytes32 _merkleRoot, string _batchId, uint256 _certificateCount, string _metadataUri)`
  - `verifyCertificate(string _certId)`
  - `verifyMerkleProof(bytes32 _root, bytes32 _leaf, bytes32[] _proof)`

---

## 5. Security & Threat Model

| Threat | Mitigation |
| :--- | :--- |
| **Tampered Certificate** | SHA-256 mismatch detected instantly during verification check. |
| **Revoked Credential Reuse** | Status is marked `REVOKED` on-chain and checked synchronously during public lookup. |
| **Data Leak / Privacy Violation** | Zero PII on-chain. AES-256-GCM encrypted off-chain storage. ZKP selective disclosure tokens. |
| **Unapproved Issuers** | Only approved addresses registered in `issuers` mapping can call `issueCertificate`. |
| **Man-In-The-Middle Attacks** | ECDSA digital signatures verify that certificate was signed by authorized issuer private key. |
