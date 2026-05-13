import { useState } from "react";
import { WalletCards } from "lucide-react";
import { connectWallet } from "../services/web3Service.js";
import { Button, Panel, Toast } from "./ui.jsx";

const WalletConnect = ({ onConnected }) => {
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleConnect = async () => {
    setIsLoading(true);
    try {
      const wallet = await connectWallet();
      setAddress(wallet);
      setError("");
      onConnected(wallet);
    } catch (err) {
      setError(err.message || "Unable to connect wallet");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Panel className="wallet-card">
      <div>
        <span className="section-kicker">Wallet access</span>
        <h3>Connect your Web3 identity</h3>
        <p>Use MetaMask when available, with a local development wallet fallback.</p>
      </div>
      <Button onClick={handleConnect} loading={isLoading} icon={WalletCards}>
        {isLoading ? "Connecting" : "Connect Wallet"}
      </Button>
      {address && <Toast type="success" message={`Connected: ${address.slice(0, 10)}...${address.slice(-6)}`} />}
      {error && <Toast type="error" message={error} />}
    </Panel>
  );
};

export default WalletConnect;
