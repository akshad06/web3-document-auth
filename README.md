# Web3 Document Auth

A decentralized document authentication platform for registering, verifying, and validating digital documents using blockchain immutability.

## Overview

- Secure document registration with SHA-256 hashing
- Blockchain-backed verification and tamper detection
- Wallet-based authentication and document dashboard
- Role-aware architecture for issuers, verifiers, and users

## Project Structure

- `frontend/` - React web portal and verification UI
- `backend/` - Express API server, MongoDB models, blockchain integration
- `smart-contracts/` - Solidity contract, Hardhat deployment, and tests
- `docs/` - architecture and setup documentation

## Getting Started

1. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Install frontend dependencies:
   ```bash
   cd ../frontend
   npm install
   ```
3. Install smart contract dependencies:
   ```bash
   cd ../smart-contracts
   npm install
   ```
4. Run MongoDB and a local Ethereum node, then start:
   - backend: `npm run dev`
   - frontend: `npm run dev`

## Notes

- Set environment variables from `.env.example`
- Deploy the smart contract and set `CONTRACT_ADDRESS` for backend usage
