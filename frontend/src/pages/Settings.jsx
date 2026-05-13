import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Bell,
  Camera,
  Code2,
  Globe2,
  Languages,
  Link2,
  Lock,
  LogOut,
  Mail,
  Moon,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  UserRound,
  Wallet,
} from "lucide-react";
import {
  changePassword,
  getSecurityOverview,
  logout,
  updateLanguagePreference,
  updateProfileSettings,
} from "../services/authService.js";
import { getApiOrigin } from "../services/apiService.js";
import { getLanguage } from "../i18n/languages.js";
import LanguageSelector from "../components/LanguageSelector.jsx";
import { Badge, Button, Page, Panel, Toast } from "../components/ui.jsx";

const profileUrl = (path) => {
  if (!path) return "";
  if (/^https?:\/\//i.test(path) || path.startsWith("data:")) return path;
  return `${getApiOrigin()}${path}`;
};

const Toggle = ({ checked, onChange, label, text }) => (
  <label className="settings-toggle">
    <span>
      <strong>{label}</strong>
      <small>{text}</small>
    </span>
    <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
  </label>
);

const SettingsSection = ({ icon: Icon, kicker, title, children }) => (
  <Panel className="settings-card">
    <div className="panel-heading">
      <Icon />
      <div>
        <span className="section-kicker">{kicker}</span>
        <h3>{title}</h3>
      </div>
    </div>
    {children}
  </Panel>
);

const Settings = ({ user, onUserUpdate }) => {
  const navigate = useNavigate();
  const { i18n, t } = useTranslation();
  const metadata = user?.metadata || {};
  const profile = metadata.profile || {};
  const initialLanguage = user?.languagePreference || localStorage.getItem("languagePreference") || i18n.language || "en";
  const initialTheme = localStorage.getItem("themePreference") || metadata.preferences?.theme || "dark";

  const [selectedLanguage, setSelectedLanguage] = useState(initialLanguage);
  const [theme, setTheme] = useState(initialTheme);
  const [profilePicture, setProfilePicture] = useState(null);
  const [profilePreview, setProfilePreview] = useState(profileUrl(profile.profilePictureUrl));
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [securityOverview, setSecurityOverview] = useState({
    loginHistory: metadata.loginHistory || [],
    activeSessions: metadata.activeSessions || [],
  });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: "", newPassword: "" });
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    bio: profile.bio || "",
    displayName: profile.displayName || user?.name || "",
    location: profile.location || "",
    website: profile.website || "",
    notifications: {
      emailAlerts: metadata.notifications?.emailAlerts ?? true,
      documentAlerts: metadata.notifications?.documentAlerts ?? true,
      securityAlerts: metadata.notifications?.securityAlerts ?? true,
      marketingUpdates: metadata.notifications?.marketingUpdates ?? false,
    },
    privacy: {
      publicProfile: metadata.privacy?.publicProfile ?? false,
      showWallet: metadata.privacy?.showWallet ?? false,
      allowQrAccess: metadata.privacy?.allowQrAccess ?? true,
      activityVisibility: metadata.privacy?.activityVisibility || "private",
    },
    security: {
      loginAlerts: metadata.security?.loginAlerts ?? true,
      requireWalletConfirmation: metadata.security?.requireWalletConfirmation ?? true,
      sessionTimeout: metadata.security?.sessionTimeout || "7d",
    },
    connectedAccounts: metadata.connectedAccounts || [
      { provider: "MetaMask", status: user?.walletAddress ? "Connected" : "Not connected" },
      { provider: "WalletConnect", status: "Available" },
      { provider: "Email", status: user?.email ? "Connected" : "Not connected" },
    ],
    socialLinks: {
      github: metadata.socialLinks?.github || "",
      linkedin: metadata.socialLinks?.linkedin || "",
      website: metadata.socialLinks?.website || profile.website || "",
    },
    preferences: {
      defaultDashboard: metadata.preferences?.defaultDashboard || "dashboard",
      compactTables: metadata.preferences?.compactTables ?? false,
      theme,
    },
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("themePreference", theme);
    setForm((current) => ({ ...current, preferences: { ...current.preferences, theme } }));
  }, [theme]);

  useEffect(() => {
    const loadSecurityOverview = async () => {
      try {
        const response = await getSecurityOverview();
        setSecurityOverview(response);
      } catch (err) {
        setMessage(err.response?.data?.message || err.message || "Unable to load security overview");
      }
    };
    if (localStorage.getItem("token")) loadSecurityOverview();
  }, []);

  const currentLanguage = getLanguage(selectedLanguage);
  const success = message && !/unable|failed|error/i.test(message);

  const updateNested = (section, key, value) => {
    setForm((current) => ({
      ...current,
      [section]: { ...current[section], [key]: value },
    }));
  };

  const walletLabel = useMemo(() => {
    if (!user?.walletAddress) return "Wallet not linked";
    return `${user.walletAddress.slice(0, 10)}...${user.walletAddress.slice(-8)}`;
  }, [user?.walletAddress]);

  const handleProfilePicture = (file) => {
    setProfilePicture(file);
    if (file) {
      setProfilePreview(URL.createObjectURL(file));
    }
  };

  const handleLanguageChange = async (languageCode) => {
    setSelectedLanguage(languageCode);
    localStorage.setItem("languagePreference", languageCode);
    await i18n.changeLanguage(languageCode);

    if (!localStorage.getItem("token")) {
      setMessage(t("settings.saved"));
      return;
    }

    setIsSaving(true);
    try {
      const response = await updateLanguagePreference(languageCode);
      onUserUpdate?.(response.user);
      setMessage(t("settings.saved"));
    } catch (err) {
      setMessage(err.response?.data?.message || err.message || "Unable to save language preference");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    const payload = new FormData();
    payload.append("name", form.name);
    payload.append("profile", JSON.stringify({
      displayName: form.displayName,
      bio: form.bio,
      location: form.location,
      website: form.website,
    }));
    payload.append("notifications", JSON.stringify(form.notifications));
    payload.append("privacy", JSON.stringify(form.privacy));
    payload.append("security", JSON.stringify(form.security));
    payload.append("connectedAccounts", JSON.stringify(form.connectedAccounts));
    payload.append("socialLinks", JSON.stringify(form.socialLinks));
    payload.append("preferences", JSON.stringify({ ...form.preferences, theme }));
    if (profilePicture) payload.append("profilePicture", profilePicture);

    try {
      const response = await updateProfileSettings(payload);
      onUserUpdate?.(response.user);
      setMessage("Profile settings saved.");
    } catch (err) {
      setMessage(err.response?.data?.message || err.message || "Unable to save profile settings");
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      const response = await changePassword(passwordForm);
      setPasswordForm({ currentPassword: "", newPassword: "" });
      setMessage(response.message || "Password changed successfully.");
    } catch (err) {
      setMessage(err.response?.data?.message || err.message || "Unable to change password");
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    onUserUpdate?.(null);
    navigate("/login", { replace: true });
  };

  return (
    <Page className="settings-page profile-settings-page">
      <div className="dashboard-header">
        <div>
          <span className="eyebrow"><ShieldCheck size={16} /> {t("settings.eyebrow")}</span>
          <h1>Profile Settings</h1>
          <p>Manage your identity, wallet profile, privacy, notifications, security, and local app preferences.</p>
        </div>
        <Badge tone="cyan">{currentLanguage.nativeName}</Badge>
      </div>

      <form className="settings-layout" onSubmit={handleSaveProfile}>
        <SettingsSection icon={UserRound} kicker="Profile" title="Personal Information">
          <div className="profile-picture-row">
            <label className="profile-picture-control">
              <input type="file" accept="image/png,image/jpeg,image/jpg" onChange={(event) => handleProfilePicture(event.target.files?.[0] || null)} />
              <span className="profile-avatar">
                {profilePreview ? <img src={profilePreview} alt="Profile preview" /> : <UserRound size={36} />}
              </span>
              <span><Camera size={16} /> Upload Photo</span>
            </label>
            <div>
              <span className="section-kicker">Account</span>
              <h3>{form.displayName || form.name || "User Profile"}</h3>
              <p>{form.email}</p>
            </div>
          </div>

          <div className="form-grid">
            <label>
              Username
              <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
            </label>
            <label>
              Display Name
              <input value={form.displayName} onChange={(event) => setForm({ ...form, displayName: event.target.value })} />
            </label>
          </div>
          <label>
            Email
            <input value={form.email} disabled />
          </label>
          <label>
            Bio
            <textarea value={form.bio} onChange={(event) => setForm({ ...form, bio: event.target.value })} rows={4} placeholder="Add a short profile bio" />
          </label>
          <div className="form-grid">
            <label>
              Location
              <input value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} placeholder="City, country" />
            </label>
            <label>
              Website
              <input value={form.website} onChange={(event) => setForm({ ...form, website: event.target.value })} placeholder="https://example.com" />
            </label>
          </div>
        </SettingsSection>

        <SettingsSection icon={Wallet} kicker="Wallet" title="Wallet Information">
          <div className="profile-lines">
            <p><span>Wallet Address</span><strong>{walletLabel}</strong></p>
            <p><span>Role</span><strong>{user?.role || "user"}</strong></p>
            <p><span>Sector</span><strong>{user?.sector || "General"}</strong></p>
          </div>
        </SettingsSection>

        <SettingsSection icon={Languages} kicker={t("common.language")} title={t("settings.languageTitle")}>
          <div className="language-current">
            <span>{t("settings.currentLanguage")}</span>
            <strong>{currentLanguage.nativeName} - {currentLanguage.name}</strong>
          </div>
          <LanguageSelector value={selectedLanguage} onChange={handleLanguageChange} disabled={isSaving} />
        </SettingsSection>

        <SettingsSection icon={theme === "dark" ? Moon : Sun} kicker="Appearance" title="Theme">
          <div className="theme-toggle-row">
            <Button type="button" variant={theme === "dark" ? "primary" : "ghost"} icon={Moon} onClick={() => setTheme("dark")}>Dark</Button>
            <Button type="button" variant={theme === "light" ? "primary" : "ghost"} icon={Sun} onClick={() => setTheme("light")}>Light</Button>
          </div>
        </SettingsSection>

        <SettingsSection icon={Bell} kicker="Notifications" title="Notification Settings">
          <Toggle checked={form.notifications.emailAlerts} onChange={(value) => updateNested("notifications", "emailAlerts", value)} label="Email Alerts" text="Receive important account updates by email." />
          <Toggle checked={form.notifications.documentAlerts} onChange={(value) => updateNested("notifications", "documentAlerts", value)} label="Document Alerts" text="Notify when documents are uploaded, shared, or flagged." />
          <Toggle checked={form.notifications.securityAlerts} onChange={(value) => updateNested("notifications", "securityAlerts", value)} label="Security Alerts" text="Warn about sensitive account activity." />
          <Toggle checked={form.notifications.marketingUpdates} onChange={(value) => updateNested("notifications", "marketingUpdates", value)} label="Product Updates" text="Occasional platform announcements." />
        </SettingsSection>

        <SettingsSection icon={Lock} kicker="Privacy" title="Privacy Controls">
          <Toggle checked={form.privacy.publicProfile} onChange={(value) => updateNested("privacy", "publicProfile", value)} label="Public Profile" text="Allow others to view your basic issuer profile." />
          <Toggle checked={form.privacy.showWallet} onChange={(value) => updateNested("privacy", "showWallet", value)} label="Show Wallet" text="Display wallet details in shared views." />
          <Toggle checked={form.privacy.allowQrAccess} onChange={(value) => updateNested("privacy", "allowQrAccess", value)} label="QR Access" text="Permit temporary QR-based document access links." />
          <label>
            Activity Visibility
            <select value={form.privacy.activityVisibility} onChange={(event) => updateNested("privacy", "activityVisibility", event.target.value)}>
              <option value="private">Private</option>
              <option value="team">Team only</option>
              <option value="public">Public</option>
            </select>
          </label>
        </SettingsSection>

        <SettingsSection icon={ShieldCheck} kicker="Security" title="Security Settings">
          <div className="security-status-grid">
            <div>
              <span className="section-kicker">Password</span>
              <strong>Active</strong>
              <small>Primary credential enabled</small>
            </div>
            <div>
              <span className="section-kicker">Security Alerts</span>
              <strong>{form.security.loginAlerts ? "Enabled" : "Disabled"}</strong>
              <small>Session and account activity notices</small>
            </div>
            <div>
              <span className="section-kicker">Sessions</span>
              <strong>{securityOverview.activeSessions?.length || 0}</strong>
              <small>Tracked active devices</small>
            </div>
          </div>
          <Toggle checked={form.security.loginAlerts} onChange={(value) => updateNested("security", "loginAlerts", value)} label="Login Alerts" text="Receive alerts for new sessions." />
          <Toggle checked={form.security.requireWalletConfirmation} onChange={(value) => updateNested("security", "requireWalletConfirmation", value)} label="Wallet Confirmation" text="Require wallet confirmation for sensitive actions." />
          <label>
            Session Timeout
            <select value={form.security.sessionTimeout} onChange={(event) => updateNested("security", "sessionTimeout", event.target.value)}>
              <option value="1d">1 day</option>
              <option value="7d">7 days</option>
              <option value="30d">30 days</option>
            </select>
          </label>
          <div className="password-change-panel">
            <span className="section-kicker">Change password</span>
            <div className="form-grid">
              <label>
                Current Password
                <input type="password" value={passwordForm.currentPassword} onChange={(event) => setPasswordForm({ ...passwordForm, currentPassword: event.target.value })} />
              </label>
              <label>
                New Password
                <input type="password" value={passwordForm.newPassword} onChange={(event) => setPasswordForm({ ...passwordForm, newPassword: event.target.value })} minLength="8" />
              </label>
            </div>
            <Button type="button" variant="secondary" icon={Lock} loading={isSaving} onClick={handleChangePassword}>Change Password</Button>
          </div>
          <div className="security-lists">
            <div>
              <span className="section-kicker">Login History</span>
              {(securityOverview.loginHistory || []).slice(0, 5).map((entry, index) => (
                <p key={`${entry.timestamp}-${index}`}><strong>{entry.event}</strong><span>{new Date(entry.timestamp).toLocaleString()}</span></p>
              ))}
            </div>
            <div>
              <span className="section-kicker">Active Sessions</span>
              {(securityOverview.activeSessions || []).slice(0, 5).map((session) => (
                <p key={session.id}><strong>{session.device}</strong><span>{new Date(session.lastActiveAt || session.createdAt).toLocaleString()}</span></p>
              ))}
            </div>
          </div>
        </SettingsSection>

        <SettingsSection icon={Link2} kicker="Accounts" title="Connected Accounts">
          <div className="connected-account-list">
            {form.connectedAccounts.map((account) => (
              <div className="connected-account" key={account.provider}>
                <span>{account.provider === "Email" ? <Mail size={18} /> : <Wallet size={18} />}</span>
                <div>
                  <strong>{account.provider}</strong>
                  <small>{account.status}</small>
                </div>
              </div>
            ))}
          </div>
        </SettingsSection>

        <SettingsSection icon={Globe2} kicker="Social" title="Social Links">
          <div className="form-grid">
            <label>
              GitHub
              <span className="input-shell"><Code2 size={17} /><input value={form.socialLinks.github} onChange={(event) => updateNested("socialLinks", "github", event.target.value)} placeholder="https://github.com/username" /></span>
            </label>
            <label>
              LinkedIn
              <span className="input-shell"><Link2 size={17} /><input value={form.socialLinks.linkedin} onChange={(event) => updateNested("socialLinks", "linkedin", event.target.value)} placeholder="https://linkedin.com/in/username" /></span>
            </label>
          </div>
          <label>
            Website
            <span className="input-shell"><Globe2 size={17} /><input value={form.socialLinks.website} onChange={(event) => updateNested("socialLinks", "website", event.target.value)} placeholder="https://example.com" /></span>
          </label>
        </SettingsSection>

        <SettingsSection icon={SlidersHorizontal} kicker="Preferences" title="Account Preferences">
          <label>
            Default Landing Page
            <select value={form.preferences.defaultDashboard} onChange={(event) => updateNested("preferences", "defaultDashboard", event.target.value)}>
              <option value="dashboard">Dashboard</option>
              <option value="government-documents">Government Documents</option>
              <option value="verify">Verify</option>
            </select>
          </label>
          <Toggle checked={form.preferences.compactTables} onChange={(value) => updateNested("preferences", "compactTables", value)} label="Compact Tables" text="Use denser rows in document registries." />
        </SettingsSection>

        <div className="settings-actions">
          <Button type="submit" loading={isSaving} icon={ShieldCheck}>{isSaving ? "Saving" : "Save Profile Settings"}</Button>
          <Button type="button" variant="ghost" icon={LogOut} onClick={handleLogout}>Logout</Button>
        </div>
      </form>

      {message && <Toast type={success ? "success" : "error"} message={message} />}
    </Page>
  );
};

export default Settings;
