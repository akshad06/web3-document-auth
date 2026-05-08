import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { JsonRpcProvider, Wallet, Contract } from "ethers";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const provider = new JsonRpcProvider(process.env.RPC_URL || "http://127.0.0.1:8545");
const privateKey = process.env.PRIVATE_KEY?.trim();
const signer = privateKey ? new Wallet(privateKey, provider) : null;

export const getProvider = () => provider;
export const getSigner = () => signer;

export const getContract = async (abi) => {
  const address = process.env.CONTRACT_ADDRESS;
  if (!address) {
    throw new Error("CONTRACT_ADDRESS is required in environment");
  }
  if (!signer) {
    throw new Error(
      "PRIVATE_KEY is required for contract write operations. Set PRIVATE_KEY in backend/.env to a funded signer private key."
    );
  }
  const code = await provider.getCode(address);
  if (code === "0x" || code === "0x0") {
    throw new Error(
      `No contract deployed at address ${address}. Deploy your contract and update backend/.env CONTRACT_ADDRESS.`
    );
  }
  return new Contract(address, abi, signer);
};
