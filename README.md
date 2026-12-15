# CertiChain: Secure Blockchain Certificate Verification & ZKP Platform

A Blockchain-Based Framework for Secure and Privacy-Preserving Certificate Verification.

![CertiChain](https://img.shields.io/badge/Solidity-v0.8.24-363636?logo=solidity)
![React](https://img.shields.io/badge/Frontend-React_18_TypeScript-61DAFB?logo=react)
![Tailwind](https://img.shields.io/badge/Design-Tailwind_CSS-38B2AC?logo=tailwind-css)
![Node](https://img.shields.io/badge/Backend-Node.js_Express-339933?logo=node.js)
![Security](https://img.shields.io/badge/Privacy-AES--256--GCM_%2B_ZKP-10b981)

---

## 1. Project Overview

CertiChain provides a complete, production-grade ecosystem for issuing, managing, sharing, and verifying tamper-proof digital credentials across:
- **Academic degrees & diplomas**
- **Professional certifications & engineering licenses**
- **Government credentials & citizen standing**
- **Legal documents & powers of attorney**
- **Corporate training & skill badges**

### Key Capabilities
- **Ethereum Smart Contract Anchoring:** Real Solidity smart contracts (`CertiChain.sol`) deployed to local Hardhat EVM.
- **Bulk Issuance via Merkle Trees:** Issue hundreds of certificates in one batch with Merkle root anchoring.
- **Privacy-Preserving Verification (ZKP):** Fiat-Shamir Schnorr Non-Interactive Zero-Knowledge Proofs and range proofs.
- **AES-256-GCM Encryption:** Off-chain document storage with zero personal data on-chain.
- **Certificate Frame Studio:** 4 aesthetic diploma frames (Royal Gold, Cyber Dark, Swiss Minimal, Quantum Holo) with high-res PNG and PDF export.
- **Interactive Hash Laboratory:** Real-time SHA-256 calculator, avalanche effect demo, and file tamper detection.
- **Decentralized Identifiers (DID) & W3C Verifiable Credentials 2.0.**

---

## 2. Demo Accounts & Credentials

The system comes pre-seeded with accounts for all 3 primary user roles:

| Role | Name | Email | Password | Access Privileges |
| :--- | :--- | :--- | :--- | :--- |
| **ADMIN** | Protocol Governance Admin | `admin@certichain.org` | `password123` | Organization approvals, system audit logs, user management |
| **ISSUER** | Demo Government | `gov@demo.org` | `password123` | Issuance form, bulk CSV/Excel upload, certificate revocation |
| **ISSUER** | MIT Technology Institute | `mit@edu.org` | `password123` | Academic degree issuance, templates, lifecycle management |
| **HOLDER** | Jane Customer | `jane@example.com` | `password123` | Personal Vault, QR codes, PDF/ZIP download, ZKP generation |
| **HOLDER** | Arjun Mehta | `arjun@example.com` | `password123` | Personal Vault, credentials sharing |

> **Note:** The top navigation bar also includes **1-Click Quick Demo Login** buttons for instant role switching!

---

## 3. Quick Start Guide

### Prerequisites
- Node.js (v18+)
- npm (v9+)

### Installation
From the project root directory (`/Users/subham/Desktop/blockchain - certi`):

```bash
# 1. Install root dependencies
npm install

# 2. Install backend dependencies
cd backend && npm install && cd ..

# 3. Install frontend dependencies
cd frontend && npm install && cd ..

# 4. Install blockchain dependencies
cd blockchain && npm install && cd ..
```

### Running the Application

You can launch both the **Backend API** and the **React Frontend** with a single command:

```bash
npm run dev
```

Or run them in separate terminals:

```bash
# Terminal 1: Backend Server (Port 5001)
npm run backend

# Terminal 2: React Frontend (Port 5173)
npm run frontend
```

Open your browser at: **`http://localhost:5173`**

---

## 4. Smart Contract Execution & Testing

To compile and execute the automated smart contract test suite:

```bash
# Run 8 Hardhat unit tests
npm run blockchain:test
```

To run a standalone local Ethereum node and deploy the contract:

```bash
# Terminal 1: Start local EVM node
npm run blockchain:node

# Terminal 2: Deploy CertiChain.sol
npm run blockchain:deploy
```

---

## 5. Demonstration Walkthrough

1. **Overview Landing Page:**
   - Explore the interactive 5-stage cryptographic architecture.
   - Inspect live smart contract telemetry.
2. **Public Verification Portal (`#verify`):**
   - Test verifying `CERT-DEMO-001` (Valid Professional License).
   - Test verifying `CERT-REV-990` (Revoked Permit - observe revocation warning and blockchain event).
   - Test verifying by file upload or SHA-256 hash.
3. **Certificate Frame Studio (`#studio`):**
   - Switch between **Royal Gold**, **Cyber Dark**, **Swiss Minimal**, and **Quantum Hologram** frames.
   - Click **Download High-Res PNG** or **Export PDF**.
4. **Zero-Knowledge Proof Privacy Engine (`#zkp`):**
   - Toggle selective disclosure flags to keep holder identity hidden.
   - Enable range proof (`GPA >= 3.5`).
   - Click **Send to Verifier** and see instant verification with 0 bytes of PII exposed.
5. **Interactive Hash Laboratory (`#lab`):**
   - Type text to observe instant SHA-256 hash calculation.
   - Observe the **Avalanche Effect** (1 character change alters ~50% of the bits).
   - Test file drag-and-drop hashing and the tamper detection comparator.
6. **Workspace / Dashboard (`#workspace`):**
   - Login as **Admin** to approve or suspend organizations.
   - Login as **Issuer** to issue individual certificates or bulk batches via CSV.
   - Login as **Holder** to view your personal vault, download ZIP, or generate shareable links.
7. **Decentralized Ledger (`#blockchain`):**
   - Inspect confirmed on-chain transactions, gas used, and block numbers.
8. **System Analytics (`#analytics`):**
   - View live issuance trends, category distributions, and real activity feed.
# A-BLOCKCHAIN-BASED-FRAMEWORK-FOR-SECURE-AND-PRIVACY-PRESERVING-CERTIFICATE-VERIFICATION
# A-BLOCKCHAIN-BASED-FRAMEWORK-FOR-SECURE-AND-PRIVACY-PRESERVING-CERTIFICATE-VERIFICATION
