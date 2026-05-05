import { useState } from "react";
import { connectWallet } from "../services/web3Service.js";

const WalletConnect = ({ onConnected }) => {
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");

  const handleConnect = async () => {
    try {
      const wallet = await connectWallet();
      setAddress(wallet);
      setError("");
      onConnected(wallet);
    } catch (err) {
      setError(err.message || "Unable to connect wallet");
    }
  };

  return (
    <div className="wallet-card">
      <button onClick={handleConnect}>Connect Wallet</button>
      {address && <p>Connected: {address}</p>}
      {error && <p className="error">{error}</p>}
    </div>
  );
};

export default WalletConnect;
