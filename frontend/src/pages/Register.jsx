import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HelpCircle, Mail, UserPlus, WalletCards } from "lucide-react";
import { useTranslation } from "react-i18next";
import { register } from "../services/authService.js";
import { connectWallet } from "../services/web3Service.js";
import { Button, Page, Panel, Toast } from "../components/ui.jsx";

const Register = () => {
  const { t } = useTranslation();
  const [form, setForm] = useState({
    name: "",
    email: "",
    walletAddress: "",
    password: "",
    sector: "",
    securityQuestion: "",
    securityAnswer: "",
    customQuestion: "",
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const navigate = useNavigate();

  const predefinedQuestions = [
    "What is your favorite teacher's name?",
    "What was your first school?",
    "What is your childhood nickname?",
    "What is your favorite book?",
    "Custom question",
  ];

  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      await register({
        name: form.name,
        email: form.email,
        walletAddress: form.walletAddress,
        password: form.password,
        sector: form.sector,
        securityQuestions: [
          { question: form.securityQuestion === "Custom question" ? form.customQuestion : form.securityQuestion, answer: form.securityAnswer },
        ],
      });
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Registration failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConnectWallet = async () => {
    setIsConnecting(true);
    try {
      const walletAddress = await connectWallet();
      setForm((prev) => ({ ...prev, walletAddress }));
      setError("");
    } catch (err) {
      setError(err.message || "Wallet connect failed");
    } finally {
      setIsConnecting(false);
    }
  };

  return (
    <Page className="auth-page register-page">
      <Panel className="auth-card wide-auth">
        <div className="auth-intro">
          <span className="auth-icon"><UserPlus size={28} /></span>
          <span className="section-kicker">Issuer onboarding</span>
          <h1>{t("auth.registerTitle")}</h1>
          <p>Bind your profile to a wallet address for blockchain-backed document registration.</p>
        </div>
        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="form-grid">
            <label>
              {t("auth.name")}
              <input name="name" value={form.name} onChange={handleChange} required />
            </label>
            <label>
              {t("auth.email")}
              <div className="input-shell">
                <Mail size={18} />
                <input type="email" name="email" value={form.email} onChange={handleChange} required />
              </div>
            </label>
          </div>
          <label>
            {t("auth.walletAddress")}
            <div className="wallet-field">
              <input
                name="walletAddress"
                value={form.walletAddress}
                onChange={handleChange}
                required
                pattern="^0x[a-fA-F0-9]{40}$"
                title="Enter a valid Ethereum address starting with 0x"
              />
              <Button type="button" onClick={handleConnectWallet} loading={isConnecting} icon={WalletCards} variant="secondary">
                {isConnecting ? "Connecting" : "MetaMask"}
              </Button>
            </div>
          </label>
          <div className="form-grid">
            <label>
              {t("auth.password")}
              <input type="password" name="password" value={form.password} onChange={handleChange} required minLength="8" />
            </label>
            <label>
              Sector
              <input name="sector" value={form.sector} onChange={handleChange} placeholder="Education, finance, health..." />
            </label>
          </div>
          <div className="security-section">
            <div>
              <span className="section-kicker"><HelpCircle size={15} /> Password recovery</span>
              <p>Choose a question you can answer later if you need to reset your password.</p>
            </div>
            <div className="form-grid">
              <label>
                Security Question
                <select name="securityQuestion" value={form.securityQuestion} onChange={handleChange} required>
                  <option value="">Select a question</option>
                  {predefinedQuestions.map((q) => (
                    <option key={q} value={q}>{q}</option>
                  ))}
                </select>
              </label>
              {form.securityQuestion === "Custom question" && (
                <label>
                  Custom Question
                  <input name="customQuestion" value={form.customQuestion} onChange={handleChange} required placeholder="Enter your custom question" />
                </label>
              )}
              <label>
                Answer
                <input name="securityAnswer" value={form.securityAnswer} onChange={handleChange} required minLength="2" />
              </label>
            </div>
          </div>
          <Button type="submit" loading={isSubmitting} icon={UserPlus}>
            {isSubmitting ? "Registering" : t("nav.register")}
          </Button>
          {error && <Toast type="error" message={error} />}
        </form>
        <p className="auth-footnote">Already registered? <Link to="/login">Login</Link></p>
      </Panel>
    </Page>
  );
};

export default Register;
