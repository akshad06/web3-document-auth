import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, HelpCircle, KeyRound, LogIn, Mail, ShieldCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { login, requestPasswordResetQuestions, resetPasswordWithSecurityQuestions } from "../services/authService.js";
import { Button, Page, Panel, Toast } from "../components/ui.jsx";

const Login = ({ onLogin }) => {
  const { t } = useTranslation();
  const [credentials, setCredentials] = useState({ email: "", password: "" });
  const [resetForm, setResetForm] = useState({ email: "", answer: "", password: "" });
  const [resetQuestions, setResetQuestions] = useState([]);
  const [resetStep, setResetStep] = useState("email");
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [error, setError] = useState("");
  const [resetMessage, setResetMessage] = useState("");
  const [resetError, setResetError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isResetLoading, setIsResetLoading] = useState(false);
  const [authStep, setAuthStep] = useState("password");
  const navigate = useNavigate();

  const handleChange = (event) => setCredentials({ ...credentials, [event.target.name]: event.target.value });
  const handleResetChange = (event) => setResetForm({ ...resetForm, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsLoading(true);
    try {
      const response = await login(credentials);
      setAuthStep("granted");
      onLogin(response.user);
      setTimeout(() => navigate("/dashboard"), 450);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRequestQuestions = async (event) => {
    event.preventDefault();
    setIsResetLoading(true);
    setResetError("");
    setResetMessage("");
    try {
      const response = await requestPasswordResetQuestions(resetForm.email);
      setResetQuestions(response.questions || []);
      setResetMessage(response.message || "Answer your security questions.");
      setResetStep("questions");
    } catch (err) {
      setResetError(err.response?.data?.message || err.message || "Unable to load security questions");
    } finally {
      setIsResetLoading(false);
    }
  };

  const handleResetPassword = async (event) => {
    event.preventDefault();
    setIsResetLoading(true);
    setResetError("");
    setResetMessage("");
    try {
      const response = await resetPasswordWithSecurityQuestions({
        email: resetForm.email,
        answers: [resetForm.answer],
        password: resetForm.password,
      });
      setResetMessage(response.message || "Password reset successfully.");
      setResetForm({ email: "", answer: "", password: "" });
      setResetQuestions([]);
      setResetStep("email");
      setShowForgotPassword(false);
      setError("");
    } catch (err) {
      setResetError(err.response?.data?.message || err.message || "Password reset failed");
    } finally {
      setIsResetLoading(false);
    }
  };

  return (
    <Page className="auth-page">
      <Panel className="auth-card">
        <div className="auth-intro">
          <span className="auth-icon"><ShieldCheck size={28} /></span>
          <span className="section-kicker">Secure access</span>
          <h1>{t("auth.loginTitle")}</h1>
          <p>{t("auth.loginSubtitle")}</p>
        </div>
        <div className="auth-progress">
          <span className={authStep !== "password" ? "complete" : "active"}><LogIn size={15} /> Password Verification</span>
          <span className={authStep === "granted" ? "active complete" : ""}><CheckCircle2 size={15} /> Access Granted</span>
        </div>
        <AnimatePresence mode="wait">
          {authStep === "password" && (
            <motion.form key="password-step" className="form-stack" onSubmit={handleSubmit} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
              <label>
                Email or Username
                <div className="input-shell">
                  <Mail size={18} />
                  <input type="text" name="email" value={credentials.email} onChange={handleChange} required />
                </div>
              </label>
              <label>
                {t("auth.password")}
                <input type="password" name="password" value={credentials.password} onChange={handleChange} required />
              </label>
              <button
                className="text-button"
                type="button"
                onClick={() => {
                  setShowForgotPassword((value) => !value);
                  setResetForm((prev) => ({ ...prev, email: prev.email || credentials.email }));
                  setResetQuestions([]);
                  setResetStep("email");
                  setResetError("");
                  setResetMessage("");
                }}
              >
                {t("auth.forgotPassword")}
              </button>
              <Button type="submit" loading={isLoading} icon={LogIn}>
                {isLoading ? "Verifying" : "Continue"}
              </Button>
              {error && <Toast type="error" message={error} />}
              {resetMessage && !showForgotPassword && <Toast type="success" message={resetMessage} />}
            </motion.form>
          )}
          {authStep === "granted" && (
            <motion.div key="granted-step" className="access-granted" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
              <CheckCircle2 size={42} />
              <h3>Access Granted</h3>
              <p>Identity verified. Redirecting to your secure dashboard.</p>
            </motion.div>
          )}
        </AnimatePresence>

        {showForgotPassword && (
          <form className="forgot-panel" onSubmit={resetStep === "email" ? handleRequestQuestions : handleResetPassword}>
            <div>
              <span className="section-kicker"><HelpCircle size={15} /> Security question reset</span>
              <h3>{t("auth.resetPassword")}</h3>
              <p>Enter your email, answer the question you set during registration, then choose a new password.</p>
            </div>
            <label>
              {t("auth.email")}
              <div className="input-shell">
                <Mail size={18} />
                <input type="email" name="email" value={resetForm.email} onChange={handleResetChange} required />
              </div>
            </label>
            {resetStep === "questions" && (
              <>
                <label>
                  {resetQuestions[0] || "Security question"}
                  <input name="answer" value={resetForm.answer} onChange={handleResetChange} required minLength="2" />
                </label>
                <label>
                  {t("auth.password")}
                  <input type="password" name="password" value={resetForm.password} onChange={handleResetChange} required minLength="8" />
                </label>
              </>
            )}
            <div className="forgot-actions">
              <Button type="submit" loading={isResetLoading} icon={KeyRound}>
                {resetStep === "email" ? "Show Questions" : "Reset Password"}
              </Button>
              {resetStep === "questions" && (
                <Button type="button" variant="ghost" onClick={() => setResetStep("email")}>
                  Change Email
                </Button>
              )}
            </div>
            {resetMessage && <Toast type="success" message={resetMessage} />}
            {resetError && <Toast type="error" message={resetError} />}
          </form>
        )}
        <p className="auth-footnote">New to DocChain? <Link to="/register">{t("home.createAccount")}</Link></p>
      </Panel>
    </Page>
  );
};

export default Login;
