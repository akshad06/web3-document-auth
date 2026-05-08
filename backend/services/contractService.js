import { getContract } from "../config/blockchain.js";
import { getAddress } from "ethers";

const contractAbi = [
  {
    inputs: [
      { internalType: "bytes32", name: "_hash", type: "bytes32" },
      { internalType: "string", name: "_metadata", type: "string" },
      { internalType: "address", name: "_owner", type: "address" }
    ],
    name: "registerDocument",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function"
  },
  {
    inputs: [{ internalType: "bytes32", name: "_hash", type: "bytes32" }],
    name: "verifyDocument",
    outputs: [{ internalType: "bool", name: "", type: "bool" }],
    stateMutability: "view",
    type: "function"
  },
  {
    inputs: [{ internalType: "bytes32", name: "_hash", type: "bytes32" }],
    name: "getDocumentDetails",
    outputs: [
      { internalType: "address", name: "owner", type: "address" },
      { internalType: "string", name: "metadata", type: "string" },
      { internalType: "uint256", name: "timestamp", type: "uint256" },
      { internalType: "bool", name: "revoked", type: "bool" }
    ],
    stateMutability: "view",
    type: "function"
  }
];

const contract = async () => await getContract(contractAbi);

export const registerDocumentOnChain = async (hash, metadata, owner) => {
  const contractInstance = await contract();
  const ownerAddress = getAddress(owner);
  const tx = await contractInstance.registerDocument(`0x${hash}`, JSON.stringify(metadata), ownerAddress);
  const receipt = await tx.wait();
  return {
    transactionHash: receipt.transactionHash,
    blockNumber: receipt.blockNumber,
    contractAddress: contractInstance.target,
  };
};

export const verifyDocumentOnChain = async (hash) => {
  const contractInstance = await contract();
  const result = await contractInstance.verifyDocument(`0x${hash}`);
  return result;
};
