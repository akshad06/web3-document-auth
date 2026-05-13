import { Link, NavLink } from "react-router-dom";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileCheck2, Home, Landmark, LayoutDashboard, LogIn, LogOut, Menu, Settings, ShieldCheck, UserPlus, X } from "lucide-react";
import { useTranslation } from "react-i18next";

const Navbar = ({ user, onLogout }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useTranslation();

  const links = user
    ? [
        { to: "/", label: t("nav.home"), icon: Home },
        { to: "/dashboard", label: t("nav.dashboard"), icon: LayoutDashboard },
        { to: "/government-documents", label: t("nav.government"), icon: Landmark },
        { to: "/verify", label: t("nav.verify"), icon: FileCheck2 },
        { to: "/settings", label: t("nav.settings"), icon: Settings },
      ]
    : [
        { to: "/", label: t("nav.home"), icon: Home },
        { to: "/login", label: t("nav.login"), icon: LogIn },
        { to: "/register", label: t("nav.register"), icon: UserPlus },
      ];

  const renderLinks = (mobile = false) => (
    <>
      {links.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={() => setIsOpen(false)}
          className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
        >
          <Icon size={17} />
          <span>{label}</span>
        </NavLink>
      ))}
      {user && (
        <button className={`nav-item logout ${mobile ? "mobile-logout" : ""}`} onClick={() => { setIsOpen(false); onLogout(); }}>
          <LogOut size={17} />
          <span>{t("nav.logout")}</span>
        </button>
      )}
    </>
  );

  return (
    <motion.nav
      className="navbar"
      initial={{ y: -22, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <Link className="brand" to="/">
        <span className="brand-mark"><ShieldCheck size={22} /></span>
        <span>DocChain</span>
      </Link>
      <div className="nav-links desktop-nav">{renderLinks()}</div>
      <button className="menu-button" onClick={() => setIsOpen((value) => !value)} aria-label="Toggle menu">
        {isOpen ? <X size={22} /> : <Menu size={22} />}
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="mobile-nav"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            {renderLinks(true)}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default Navbar;
