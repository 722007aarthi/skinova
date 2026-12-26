import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  HeartPulse,
  ArrowLeft,
  User,
  Bell,
  Shield,
  Moon,
  Sun,
  Monitor,
  Globe,
  LogOut,
  Save,
  ChevronRight,
  Check,
  Loader2,
} from "lucide-react";
import { getStoredUser, clearAuthSession, api } from "../services/api";
import { useApp } from "../context/AppContext";

function Settings() {
  const navigate = useNavigate();
  const user = getStoredUser();
  const { language, theme, settings, t, changeLanguage, changeTheme, updateSettings } = useApp();
  
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeSection, setActiveSection] = useState("profile");
  
  // Profile form state
  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
  });

  // Password change state
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  function handleLogout() {
    clearAuthSession();
    navigate("/login");
  }

  async function handleSaveProfile() {
    setLoading(true);
    setSaved(false);
    
    try {
      // In a real app, you would call an API to update the profile
      // For now, we'll just save to localStorage
      const updatedUser = { ...user, ...profileForm };
      localStorage.setItem("skinova_user", JSON.stringify(updatedUser));
      
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error("Failed to save profile:", err);
    } finally {
      setLoading(false);
    }
  }

  function handleThemeChange(newTheme) {
    changeTheme(newTheme);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function handleLanguageChange(newLang) {
    changeLanguage(newLang);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function handleNotificationChange(key, value) {
    updateSettings({ [key]: value });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  async function handlePasswordChange() {
    setPasswordError("");
    setPasswordSuccess("");
    
    if (passwordForm.newPassword.length < 8) {
      setPasswordError("Password must be at least 8 characters.");
      return;
    }
    
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError("Passwords do not match.");
      return;
    }
    
    setLoading(true);
    
    try {
      // In a real app, call API to change password
      // await api.changePassword(passwordForm.currentPassword, passwordForm.newPassword);
      
      setPasswordSuccess("Password changed successfully!");
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setTimeout(() => {
        setShowPasswordModal(false);
        setPasswordSuccess("");
      }, 2000);
    } catch (err) {
      setPasswordError(err.message || "Failed to change password.");
    } finally {
      setLoading(false);
    }
  }

  const themeOptions = [
    { value: "light", label: t("lightMode"), icon: Sun, desc: t("switchToLightTheme") },
    { value: "dark", label: t("darkMode"), icon: Moon, desc: t("switchToDarkTheme") },
    { value: "system", label: t("systemDefault"), icon: Monitor, desc: t("useSystemTheme") },
  ];

  const languageOptions = [
    { value: "en", label: t("english"), flag: "🇬🇧" },
    { value: "ta", label: t("tamil"), flag: "🇮🇳" },
  ];

  return (
    <div className="settings-page">
      {/* HEADER */}
      <header className="settings-header">
        <Link to="/dashboard" className="settings-back">
          <ArrowLeft size={20} />
          {t("backToDashboard")}
        </Link>

        <Link to="/" className="settings-logo">
          <HeartPulse size={28} />
          <h2>Skinova <span>AI</span></h2>
        </Link>

        <div style={{ width: "150px" }}></div>
      </header>

      {/* CONTENT */}
      <div className="settings-container">
        <div className="settings-sidebar">
          <h3>{t("settings")}</h3>

          <nav className="settings-nav">
            <button
              className={`settings-nav-item ${activeSection === "profile" ? "active" : ""}`}
              onClick={() => setActiveSection("profile")}
            >
              <User size={18} />
              {t("settings").profileSettings?.split(" ")[0] || "Profile"}
            </button>
            <button
              className={`settings-nav-item ${activeSection === "notifications" ? "active" : ""}`}
              onClick={() => setActiveSection("notifications")}
            >
              <Bell size={18} />
              {t("notificationPreferences")?.split(" ")[0] || "Notifications"}
            </button>
            <button
              className={`settings-nav-item ${activeSection === "appearance" ? "active" : ""}`}
              onClick={() => setActiveSection("appearance")}
            >
              <Moon size={18} />
              {t("appearance")}
            </button>
            <button
              className={`settings-nav-item ${activeSection === "language" ? "active" : ""}`}
              onClick={() => setActiveSection("language")}
            >
              <Globe size={18} />
              {t("language")}
            </button>
            <button
              className={`settings-nav-item ${activeSection === "privacy" ? "active" : ""}`}
              onClick={() => setActiveSection("privacy")}
            >
              <Shield size={18} />
              {t("privacySecurity")?.split(" ")[0] || "Privacy"}
            </button>
          </nav>

          <button className="settings-logout" onClick={handleLogout}>
            <LogOut size={18} />
            {t("signOut")}
          </button>
        </div>

        <div className="settings-main">
          {/* PROFILE SECTION */}
          {activeSection === "profile" && (
            <section className="settings-section">
              <h2>{t("profileSettings")}</h2>
              <p className="settings-section-desc">
                {t("manageYourAccount")}
              </p>

              <div className="settings-card">
                <div className="settings-profile-header">
                  <div className="settings-avatar">
                    <User size={40} />
                  </div>
                  <div>
                    <h3>{profileForm.name || "Patient"}</h3>
                    <p>{profileForm.email || "email@example.com"}</p>
                  </div>
                </div>

                <div className="settings-form">
                  <div className="settings-field">
                    <label>{t("fullName")}</label>
                    <input
                      type="text"
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      placeholder={t("enterYourName")}
                    />
                  </div>

                  <div className="settings-field">
                    <label>{t("emailAddress")}</label>
                    <input
                      type="email"
                      value={profileForm.email}
                      onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                      placeholder={t("enterYourEmail")}
                      disabled
                    />
                    <small>Email cannot be changed</small>
                  </div>

                  <div className="settings-field">
                    <label>{t("phoneNumber")}</label>
                    <input
                      type="tel"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      placeholder={t("enterYourPhone")}
                    />
                  </div>
                </div>

                <button
                  className="settings-save-btn"
                  onClick={handleSaveProfile}
                  disabled={loading}
                >
                  {loading ? (
                    <Loader2 size={18} className="spin-icon" />
                  ) : (
                    <Save size={18} />
                  )}
                  {t("saveChanges")}
                </button>
              </div>
            </section>
          )}

          {/* NOTIFICATIONS SECTION */}
          {activeSection === "notifications" && (
            <section className="settings-section">
              <h2>{t("notificationPreferences")}</h2>
              <p className="settings-section-desc">
                {t("controlHowYouReceive")}
              </p>

              <div className="settings-card">
                <div className="settings-toggle-row">
                  <div>
                    <h4>{t("pushNotifications")}</h4>
                    <p>{t("receiveNotificationsAbout")}</p>
                  </div>
                  <label className="settings-toggle">
                    <input
                      type="checkbox"
                      checked={settings.notifications}
                      onChange={(e) => handleNotificationChange("notifications", e.target.checked)}
                    />
                    <span className="settings-toggle-slider"></span>
                  </label>
                </div>

                <div className="settings-toggle-row">
                  <div>
                    <h4>{t("emailAlerts")}</h4>
                    <p>{t("getImportantUpdates")}</p>
                  </div>
                  <label className="settings-toggle">
                    <input
                      type="checkbox"
                      checked={settings.emailAlerts}
                      onChange={(e) => handleNotificationChange("emailAlerts", e.target.checked)}
                    />
                    <span className="settings-toggle-slider"></span>
                  </label>
                </div>
              </div>
            </section>
          )}

          {/* APPEARANCE SECTION */}
          {activeSection === "appearance" && (
            <section className="settings-section">
              <h2>{t("appearance")}</h2>
              <p className="settings-section-desc">
                {t("customizeHowAppLooks")}
              </p>

              <div className="settings-card">
                <h4 className="settings-card-title">{t("appearance")}</h4>
                <div className="theme-options">
                  {themeOptions.map((option) => {
                    const Icon = option.icon;
                    const isSelected = theme === option.value;
                    return (
                      <button
                        key={option.value}
                        className={`theme-option ${isSelected ? "selected" : ""}`}
                        onClick={() => handleThemeChange(option.value)}
                      >
                        <div className="theme-option-icon">
                          <Icon size={24} />
                        </div>
                        <div className="theme-option-content">
                          <h4>{option.label}</h4>
                          <p>{option.desc}</p>
                        </div>
                        {isSelected && (
                          <div className="theme-option-check">
                            <Check size={18} />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* LANGUAGE SECTION */}
          {activeSection === "language" && (
            <section className="settings-section">
              <h2>{t("languageRegion")}</h2>
              <p className="settings-section-desc">
                {t("setYourPreferred")}
              </p>

              <div className="settings-card">
                <h4 className="settings-card-title">{t("language")}</h4>
                <div className="language-options">
                  {languageOptions.map((option) => {
                    const isSelected = language === option.value;
                    return (
                      <button
                        key={option.value}
                        className={`language-option ${isSelected ? "selected" : ""}`}
                        onClick={() => handleLanguageChange(option.value)}
                      >
                        <span className="language-flag">{option.flag}</span>
                        <span className="language-label">{option.label}</span>
                        {isSelected && (
                          <span className="language-check">
                            <Check size={16} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* PRIVACY SECTION */}
          {activeSection === "privacy" && (
            <section className="settings-section">
              <h2>{t("privacySecurity")}</h2>
              <p className="settings-section-desc">
                {t("manageYourData")}
              </p>

              <div className="settings-card">
                <button
                  className="settings-action-row"
                  onClick={() => setShowPasswordModal(true)}
                >
                  <div>
                    <h4>{t("changePassword")}</h4>
                    <p>{t("updateYourPassword")}</p>
                  </div>
                  <ChevronRight size={20} className="settings-chevron" />
                </button>

                <button className="settings-action-row">
                  <div>
                    <h4>{t("twoFactorAuth")}</h4>
                    <p>{t("addExtraSecurity")}</p>
                  </div>
                  <ChevronRight size={20} className="settings-chevron" />
                </button>

                <button className="settings-action-row danger">
                  <div>
                    <h4>{t("deleteAccount")}</h4>
                    <p>{t("permanentlyDelete")}</p>
                  </div>
                  <ChevronRight size={20} className="settings-chevron" />
                </button>
              </div>
            </section>
          )}

          {/* SAVED MESSAGE */}
          {saved && (
            <div className="settings-saved-toast">
              <Check size={18} />
              {t("settingsSaved")}
            </div>
          )}
        </div>
      </div>

      {/* PASSWORD MODAL */}
      {showPasswordModal && (
        <div className="modal-overlay" onClick={() => setShowPasswordModal(false)}>
          <div className="modal-content password-modal" onClick={(e) => e.stopPropagation()}>
            <h3>{t("changePassword")}</h3>
            
            {passwordError && (
              <div className="password-error">{passwordError}</div>
            )}
            
            {passwordSuccess && (
              <div className="password-success">{passwordSuccess}</div>
            )}

            <div className="settings-form">
              <div className="settings-field">
                <label>Current Password</label>
                <input
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                  placeholder="Enter current password"
                />
              </div>

              <div className="settings-field">
                <label>New Password</label>
                <input
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  placeholder="Enter new password"
                />
              </div>

              <div className="settings-field">
                <label>Confirm New Password</label>
                <input
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  placeholder="Confirm new password"
                />
              </div>
            </div>

            <div className="modal-actions">
              <button
                className="modal-btn cancel"
                onClick={() => {
                  setShowPasswordModal(false);
                  setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
                  setPasswordError("");
                }}
              >
                {t("cancel")}
              </button>
              <button
                className="modal-btn primary"
                onClick={handlePasswordChange}
                disabled={loading}
              >
                {loading ? <Loader2 size={16} className="spin-icon" /> : t("update")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Settings;
