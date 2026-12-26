import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  ScanFace,
  CalendarDays,
  FileText,
  Stethoscope,
  Settings,
  LogOut,
  Bell,
  UserRound,
  ArrowRight,
  Clock,
  HeartPulse
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { api, clearAuthSession, getStoredUser } from "../services/api";
import LocationDetector from "../components/LocationDetector";
import PatientNotifications from "../components/PatientNotifications";
import { useApp } from "../context/AppContext";

function Dashboard() {
  const navigate = useNavigate();
  const { t } = useApp();
  const [user, setUser] = useState(() => getStoredUser());
  const [stats, setStats] = useState({
    analyses_count: 0,
    appointments_count: 0,
    reports_count: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      try {
        const data = await api.getDashboard();
        if (!active) return;
        if (data.user) {
          setUser(data.user);
        }
        if (data.stats) {
          setStats(data.stats);
        }
        setRecentActivity(data.recent_activity || []);
      } catch (err) {
        if (active) {
          setError("Could not sync dashboard with backend: " + err.message);
        }
      }
    }
    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  function handleLogout() {
    clearAuthSession();
    navigate("/login");
  }

  const pad = (value) => String(value ?? 0).padStart(2, "0");

  return (
    <div className="dashboard">
      {/* SIDEBAR */}
      <aside className="dashboard-sidebar">
        <Link to="/" className="dashboard-logo">
          <HeartPulse size={28} />
          <h2>Skinova <span>AI</span></h2>
        </Link>

        <p className="sidebar-heading">MAIN MENU</p>

        <nav className="sidebar-nav">
          <Link to="/dashboard" className="sidebar-link active">
            <LayoutDashboard size={19} />
            {t("dashboard")}
          </Link>

          <Link to="/analysis" className="sidebar-link">
            <ScanFace size={19} />
            {t("skinAnalysis")}
          </Link>

          <Link to="/my-appointments" className="sidebar-link">
            <CalendarDays size={19} />
            {t("appointments")}
          </Link>

          <Link to="/my-reports" className="sidebar-link">
            <FileText size={19} />
            {t("myReports")}
          </Link>

          <Link to="/doctors" className="sidebar-link">
            <Stethoscope size={19} />
            {t("findDoctors")}
          </Link>
        </nav>

        <div className="sidebar-bottom">
          <Link to="/settings" className="sidebar-link settings-link">
            <Settings size={19} />
            {t("settings")}
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="sidebar-link logout-link"
          >
            <LogOut size={19} />
            {t("signOut")}
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="dashboard-main" id="overview">
        {/* TOPBAR */}
        <header className="dashboard-header">
          <div>
            <h2>{t("patientDashboard")}</h2>
            <p>{t("welcomeTo")}</p>
          </div>

          <div className="dashboard-header-right">
            <PatientNotifications />

            <div className="profile-small">
              <div className="profile-avatar">
                <UserRound size={20} />
              </div>

              <div>
                <strong>{user?.name || "Patient"}</strong>
                <small>{user?.email || "My Account"}</small>
              </div>
            </div>
          </div>
        </header>

        {error && <p className="analysis-message">{error}</p>}

        {/* WELCOME BANNER */}
        <section className="dashboard-welcome">
          <div>
            <span>{t("yourSkinHealthJourney")}</span>

            <h1>{t("hello")}, {user?.name ? user.name : t("welcomeBack")}!</h1>

            <p>{t("takeStepTowards")}</p>

            <Link to="/analysis" className="dashboard-start-button">
              {t("startSkinAnalysis")} <ArrowRight size={17} />
            </Link>
          </div>

          <div className="welcome-icon">
            <ScanFace size={100} />
          </div>
        </section>

        {/* PATIENT LOCATION */}
        <LocationDetector compact />

        {/* STATISTICS */}
        <section className="dashboard-stats">
          <div className="dashboard-stat-card">
            <div className="stat-icon teal-icon">
              <ScanFace />
            </div>
            <div>
              <p>{t("skinAnalyses")}</p>
              <h2>{pad(stats.analyses_count)}</h2>
              <small>{t("totalScreeningRecords")}</small>
            </div>
          </div>

          <div className="dashboard-stat-card">
            <div className="stat-icon blue-icon">
              <CalendarDays />
            </div>
            <div>
              <p>{t("appointments")}</p>
              <h2>{pad(stats.appointments_count)}</h2>
              <small>{t("bookingRecords")}</small>
            </div>
          </div>

          <div className="dashboard-stat-card">
            <div className="stat-icon purple-icon">
              <FileText />
            </div>
            <div>
              <p>{t("myReportsCount")}</p>
              <h2>{pad(stats.reports_count)}</h2>
              <small>{t("availableReports")}</small>
            </div>
          </div>
        </section>

        {/* QUICK ACTIONS */}
        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <h2>{t("quickActions")}</h2>
              <p>{t("accessYourSkinHealth")}</p>
            </div>
          </div>

          <div className="quick-action-grid">
            <Link to="/analysis" className="quick-action-card">
              <div className="quick-icon">
                <ScanFace />
              </div>
              <h3>{t("aiSkinAnalysis")}</h3>
              <p>{t("uploadYourSkinImage")}</p>
              <ArrowRight size={18} />
            </Link>

            <Link to="/doctors" className="quick-action-card">
              <div className="quick-icon">
                <Stethoscope />
              </div>
              <h3>{t("findDermatologists")}</h3>
              <p>{t("exploreSkinSpecialists")}</p>
              <ArrowRight size={18} />
            </Link>

            <Link to="/my-appointments" className="quick-action-card">
              <div className="quick-icon">
                <CalendarDays />
              </div>
              <h3>{t("bookAppointment")}</h3>
              <p>{t("manageOrRequest")}</p>
              <ArrowRight size={18} />
            </Link>
          </div>
        </section>

        {/* RECENT ACTIVITY */}
        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <h2>{t("recentActivity")}</h2>
              <p>{t("yourLatestActivities")}</p>
            </div>
          </div>

          {recentActivity.length === 0 ? (
            <div className="activity-empty">
              <div className="empty-icon">
                <Clock size={32} />
              </div>

              <h3>{t("noRecentActivity")}</h3>

              <p>{t("activityWillAppear")}</p>

              <Link to="/analysis">
                {t("startYourFirst")} <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="result-card">
              <div className="result-details">
                {recentActivity.map((item, idx) => (
                  <div key={`${item.type}-${idx}`}>
                    <span>{item.type === "analysis" ? "SKIN SCREENING" : "APPOINTMENT"} · {item.status}</span>
                    <strong>{item.title}</strong>
                    <p>{item.subtitle}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* DISCLAIMER */}
        <div className="dashboard-disclaimer">
          <HeartPulse size={19} />
          <p>{t("skinovaAiProvides")}</p>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
