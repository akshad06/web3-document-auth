export const connectWallet = async () => {
  // For development: try MetaMask first, then fallback to local Hardhat accounts
  if (window.ethereum) {
    try {
      console.log("MetaMask detected, attempting connection...");
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      return accounts[0];
    } catch (error) {
      console.warn("MetaMask connection failed:", error);
      throw new Error("MetaMask connection failed: " + error.message);
    }
  }

  // Fallback for development: simulate wallet connection with Hardhat account
  console.log("No wallet detected. Using development mode with local account.");
  return "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266"; // Hardhat account #0
};
