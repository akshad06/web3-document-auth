# Local Setup

## Prerequisites

- Node.js 18+
- npm
- MongoDB
- Local Ethereum node (Hardhat node or Ganache)

## Backend

1. Copy `.env.example` to `.env` in `backend/`.
2. Set `MONGO_URI`, `JWT_SECRET`, `RPC_URL`, `CONTRACT_ADDRESS`, and `PRIVATE_KEY`.
3. Run `npm install`.
4. Start the API server: `npm run dev`.

## Frontend

1. Run `npm install` in `frontend/`.
2. Start the React app: `npm run dev`.

## Smart Contracts

1. Run `npm install` in `smart-contracts/`.
2. Start a local node: `npx hardhat node`.
3. Deploy contract: `npm run deploy`.
4. Use the deployed address in `backend/.env`.
