import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import Navbar from "./components/Navbar.jsx";
import HelpChatbot from "./components/HelpChatbot.jsx";
import Home from "./pages/Home.jsx";
import Register from "./pages/Register.jsx";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import GovernmentDocuments from "./pages/GovernmentDocuments.jsx";
import Verify from "./pages/Verify.jsx";
import QrAccess from "./pages/QrAccess.jsx";
import Settings from "./pages/Settings.jsx";
import { getCurrentUser, logout } from "./services/authService.js";

const ProtectedRoute = ({ children }) => {
  const isAuth = localStorage.getItem("token");
  return isAuth ? children : <Navigate to="/login" replace />;
};

const App = () => {
  const [user, setUser] = useState(null);
  const { i18n } = useTranslation();

  useEffect(() => {
    const currentUser = getCurrentUser();
    setUser(currentUser);
    const savedLanguage = currentUser?.languagePreference || localStorage.getItem("languagePreference") || "en";
    const savedTheme = localStorage.getItem("themePreference") || "dark";
    document.documentElement.dataset.theme = savedTheme;
    i18n.changeLanguage(savedLanguage);
  }, []);

  useEffect(() => {
    if (!localStorage.getItem("token")) return undefined;
    const timeoutMs = Number(localStorage.getItem("inactivityTimeoutMs")) || 30 * 60 * 1000;
    let timer;
    const resetTimer = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        logout();
        setUser(null);
        window.location.assign("/login");
      }, timeoutMs);
    };
    ["mousemove", "keydown", "click", "scroll", "touchstart"].forEach((eventName) => window.addEventListener(eventName, resetTimer, { passive: true }));
    resetTimer();
    return () => {
      window.clearTimeout(timer);
      ["mousemove", "keydown", "click", "scroll", "touchstart"].forEach((eventName) => window.removeEventListener(eventName, resetTimer));
    };
  }, [user]);

  return (
    <BrowserRouter>
      <div className="app-background" aria-hidden="true">
        <motion.span animate={{ y: [0, -18, 0], opacity: [0.35, 0.7, 0.35] }} transition={{ duration: 8, repeat: Infinity }} />
        <motion.span animate={{ y: [0, 22, 0], opacity: [0.2, 0.5, 0.2] }} transition={{ duration: 10, repeat: Infinity }} />
        <motion.span animate={{ x: [0, 18, 0], opacity: [0.22, 0.55, 0.22] }} transition={{ duration: 9, repeat: Infinity }} />
      </div>
      <Navbar user={user} onLogout={() => { logout(); setUser(null); }} />
      <main className="app-shell">
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/" element={<Home user={user} />} />
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login onLogin={setUser} />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard user={user} /></ProtectedRoute>} />
            <Route path="/government-documents" element={<ProtectedRoute><GovernmentDocuments user={user} /></ProtectedRoute>} />
            <Route path="/verify" element={<ProtectedRoute><Verify /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><Settings user={user} onUserUpdate={setUser} /></ProtectedRoute>} />
            <Route path="/qr-access/:token" element={<QrAccess />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AnimatePresence>
      </main>
      <HelpChatbot />
    </BrowserRouter>
  );
};

export default App;
