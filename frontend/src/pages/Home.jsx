import WalletConnect from "../components/WalletConnect.jsx";

const Home = ({ user }) => {
  return (
    <section className="page home-page">
      <div className="hero-card">
        <h1>Decentralized Document Authentication</h1>
        <p>Register, verify, and validate documents with blockchain-backed trust.</p>
        <div className="hero-actions">
          {user ? <p>Welcome back, {user.name}</p> : <p>Create an account or connect your wallet to start.</p>}
        </div>
      </div>
      <WalletConnect onConnected={() => {}} />
    </section>
  );
};

export default Home;
