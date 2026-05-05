# Architecture Overview

The system is built as a tri-layer application:

- **Frontend**: React + Vite UI offering registration, document upload, and verification workflows.
- **Backend**: Express API server handling authentication, file hashing, MongoDB storage, and blockchain interaction.
- **Blockchain**: Solidity `DocumentAuth` smart contract registering document hashes, ownership, and revocation status on-chain.

Flow:
1. User registers through wallet-backed authentication.
2. Document upload computes SHA-256 hash on the server.
3. Hash and metadata are recorded in the smart contract.
4. Verifications compare uploaded file hashes against blockchain records.
