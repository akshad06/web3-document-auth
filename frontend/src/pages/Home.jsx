import WalletConnect from "../components/WalletConnect.jsx";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { ArrowRight, BadgeCheck, Binary, DatabaseZap, FileLock2, Fingerprint, Network, Radar, ShieldCheck, Sparkles } from "lucide-react";
import { Button, Page, Panel, itemVariants } from "../components/ui.jsx";

const Home = ({ user }) => {
  const { t } = useTranslation();
  const trustMetrics = [
    { label: "Proof engine", value: "SHA-256" },
    { label: "Verification", value: "On-chain" },
    { label: "Identity", value: "Wallet bound" },
  ];

  return (
    <Page className="home-page">
      <div className="hero-particles" aria-hidden="true">
        {Array.from({ length: 12 }).map((_, index) => (
          <motion.span
            key={index}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: [0.15, 0.65, 0.15], y: [0, -18 - index, 0] }}
            transition={{ duration: 5 + (index % 4), repeat: Infinity, delay: index * 0.18 }}
          />
        ))}
      </div>
      <div className="hero-grid">
        <motion.div className="hero-copy" variants={itemVariants}>
          <div className="eyebrow"><Sparkles size={16} /> {t("home.eyebrow")}</div>
          <h1>{t("home.title")}</h1>
          <p>
            {t("home.subtitle")}
          </p>
          <div className="hero-actions">
            <Link to={user ? "/dashboard" : "/register"}>
              <Button icon={ArrowRight}>{user ? t("home.openDashboard") : t("home.createAccount")}</Button>
            </Link>
            <Link to={user ? "/verify" : "/login"}>
              <Button variant="ghost">{user ? t("home.verifyDocument") : t("nav.login")}</Button>
            </Link>
          </div>
          <div className="welcome-strip">
            {user ? <>Welcome back, <strong>{user.name}</strong></> : "Secure onboarding for issuers, verifiers and teams."}
          </div>
          <div className="hero-trust-strip">
            {trustMetrics.map((metric) => (
              <motion.div key={metric.label} whileHover={{ y: -3 }}>
                <span>{metric.label}</span>
                <strong>{metric.value}</strong>
              </motion.div>
            ))}
          </div>
        </motion.div>
        <Panel className="hero-visual">
          <motion.div
            className="live-status-pill"
            animate={{ boxShadow: ["0 0 0 rgba(34,211,238,0)", "0 0 34px rgba(34,211,238,.24)", "0 0 0 rgba(34,211,238,0)"] }}
            transition={{ duration: 2.8, repeat: Infinity }}
          >
            <span /> Network proof live
          </motion.div>
          <motion.div className="orbit-card" animate={{ y: [0, -8, 0] }} transition={{ duration: 5, repeat: Infinity }}>
            <span className="orbit-ring" />
            <span className="orbit-ring orbit-ring-two" />
            <div className="core-lock">
              <FileLock2 size={44} />
            </div>
            <motion.div className="orbit-node node-a" animate={{ scale: [1, 1.14, 1] }} transition={{ duration: 3, repeat: Infinity }}><Fingerprint size={18} /></motion.div>
            <motion.div className="orbit-node node-b" animate={{ scale: [1, 1.14, 1] }} transition={{ duration: 3.4, repeat: Infinity }}><Binary size={18} /></motion.div>
            <motion.div className="orbit-node node-c" animate={{ scale: [1, 1.14, 1] }} transition={{ duration: 3.8, repeat: Infinity }}><BadgeCheck size={18} /></motion.div>
          </motion.div>
          <div className="chain-row">
            {["Hash", "Sign", "Anchor", "Verify"].map((step) => <span key={step}>{step}</span>)}
          </div>
          <div className="metric-grid">
            <div><strong>SHA-256</strong><span>Document fingerprinting</span></div>
            <div><strong>Web3</strong><span>Wallet-linked ownership</span></div>
            <div><strong>Live</strong><span>On-chain verification</span></div>
          </div>
        </Panel>
      </div>
      <WalletConnect onConnected={() => {}} />
      <div className="feature-grid">
        {[
          { icon: Fingerprint, title: "Tamper Evident", text: "Every upload receives a unique hash that exposes file changes instantly." },
          { icon: DatabaseZap, title: "On-Chain Proof", text: "Registration writes proof to the smart contract without changing your workflow." },
          { icon: FileLock2, title: "Fast Verification", text: "Verify incoming documents through a focused, audit-friendly interface." },
          { icon: ShieldCheck, title: "Issuer Ready", text: "Designed for teams that need clean records, strong identity, and fast review cycles." },
          { icon: Radar, title: "Live Trust Signals", text: "Animated states keep upload, wallet, and verification activity clear at a glance." },
          { icon: Network, title: "Web3 Native", text: "Wallet-first ownership and smart contract proofing stay integrated into the workflow." },
        ].map(({ icon: Icon, title, text }) => (
          <Panel className="feature-card" key={title}>
            <Icon size={24} />
            <h3>{title}</h3>
            <p>{text}</p>
          </Panel>
        ))}
      </div>
    </Page>
  );
};

export default Home;
