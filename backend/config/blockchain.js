import { StaticJsonRpcProvider, Wallet, Contract } from "ethers";

const provider = new StaticJsonRpcProvider(process.env.RPC_URL || "http://127.0.0.1:8545");
const signer = process.env.PRIVATE_KEY ? new Wallet(process.env.PRIVATE_KEY, provider) : null;

export const getProvider = () => provider;
export const getSigner = () => signer;

export const getContract = (abi) => {
  const address = process.env.CONTRACT_ADDRESS;
  if (!address) {
    throw new Error("CONTRACT_ADDRESS is required in environment");
  }
  if (!signer) {
    throw new Error("PRIVATE_KEY is required for contract write operations");
  }
  return new Contract(address, abi, signer);
};
