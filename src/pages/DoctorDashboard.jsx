import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  HeartPulse,
  Calendar,
  Clock,
  User,
  Mail,
  Phone,
  CheckCircle,
  XCircle,
  Bell,
  ChevronDown,
  LogOut,
  Settings,
  Menu,
  X,
  RefreshCw,
  MessageSquare,
} from "lucide-react";
import { api, getAuthToken, clearAuthSession, resolveMediaUrl } from "../services/api";

function DoctorDashboard() {
  const [doctor, setDoctor] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, accepted: 0, rejected: 0, cancelled: 0 });
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState("");
  const [statusNotice, setStatusNotice] = useState("");
  const [activeTab, setActiveTab] = useState("pending");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notesModal, setNotesModal] = useState({ open: false, appointmentId: null, action: null });
  const [doctorNotes, setDoctorNotes] = useState("");
  const navigate = useNavigate();

  const token = getAuthToken();

  useEffect(() => {
    if (!token) {
      navigate("/doctor-login");
      return;
    }
    fetchDashboardData();
  }, [token, navigate]);

  async function fetchDashboardData() {
    setLoading(true);
    setError("");
    try {
      const [profileRes, appointmentsRes, statsRes, notifRes] = await Promise.all([
        api.getDoctorProfile(),
        api.getDoctorAppointments(),
        api.getDoctorAppointmentStats(),
        api.getNotifications(),
      ]);

      setDoctor(profileRes.doctor);
      setAppointments(appointmentsRes.appointments || []);
      setStats(statsRes);
      setNotifications(notifRes.notifications || []);
      setUnreadCount(notifRes.unread_count || 0);
    } catch (err) {
      setError(err.message || "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusUpdate(appointmentId, newStatus, notes = "") {
    setActionLoading(appointmentId);
    setStatusNotice("");
    try {
      const res = await api.updateAppointmentStatus(appointmentId, { status: newStatus, notes });
      await fetchDashboardData();
      setNotesModal({ open: false, appointmentId: null, action: null });
      setDoctorNotes("");
      const notifNote = res.notification_sent ? "In-app notification sent." : "";
      const smsNote = res.sms_sent
        ? "SMS sent to patient."
        : res.sms_details?.error
          ? "SMS not sent (Twilio not configured)."
          : "";
      setStatusNotice([`Appointment ${newStatus}.`, notifNote, smsNote].filter(Boolean).join(" "));
    } catch (err) {
      setError(err.message || `Failed to ${newStatus} appointment`);
    } finally {
      setActionLoading(null);
    }
  }

  async function handleMarkNotificationRead(notificationId) {
    try {
      await api.markNotificationRead(notificationId);
      setNotifications(prev =>
        prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error("Failed to mark notification as read:", err);
    }
  }

  async function handleMarkAllNotificationsRead() {
    try {
      await api.markAllNotificationsRead();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error("Failed to mark all notifications as read:", err);
    }
  }

  function handleLogout() {
    clearAuthSession();
    navigate("/doctor-login");
  }

  function openNotesModal(appointmentId, action) {
    setNotesModal({ open: true, appointmentId, action });
    setDoctorNotes("");
  }

  const filteredAppointments = appointments.filter(apt => {
    if (activeTab === "all") return true;
    return apt.status === activeTab;
  });

  const getStatusBadge = (status) => {
    const styles = {
      pending: "status-pending",
      accepted: "status-accepted",
      rejected: "status-rejected",
      cancelled: "status-cancelled",
    };
    return styles[status] || "status-pending";
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="dashboard-spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="doctor-dashboard">
      {/* Sidebar */}
      <aside className={`doctor-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <HeartPulse size={28} />
            <span>Skinova AI</span>
          </div>
          <button className="sidebar-close" onClick={() => setSidebarOpen(false)}>
            <X size={24} />
          </button>
        </div>

        <div className="sidebar-profile">
          <div className="sidebar-avatar">
            {doctor?.image ? (
              <img src={resolveMediaUrl(doctor.image)} alt={doctor.name} />
            ) : (
              <User size={32} />
            )}
          </div>
          <h3>{doctor?.name || "Doctor"}</h3>
          <p>{doctor?.specialization || "Dermatologist"}</p>
        </div>

        <nav className="sidebar-nav">
          <Link to="#" className="sidebar-link active">
            <Calendar size={20} />
            <span>Appointments</span>
          </Link>
          <Link to="#" className="sidebar-link" onClick={() => setShowNotifications(true)}>
            <Bell size={20} />
            <span>Notifications</span>
            {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
          </Link>
          <Link to="/settings" className="sidebar-link">
            <Settings size={20} />
            <span>Settings</span>
          </Link>
        </nav>

        <div className="sidebar-footer">
          <button className="sidebar-logout" onClick={handleLogout}>
            <LogOut size={20} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="doctor-main">
        {/* Header */}
        <header className="doctor-header">
          <button className="menu-toggle" onClick={() => setSidebarOpen(true)}>
            <Menu size={24} />
          </button>

          <div className="header-title">
            <h1>Welcome, {doctor?.name || "Doctor"}</h1>
            <p>Manage your appointments and patient requests</p>
          </div>

          <div className="header-actions">
            <button className="refresh-btn" onClick={fetchDashboardData}>
              <RefreshCw size={18} />
              <span>Refresh</span>
            </button>

            <div className="notification-bell" onClick={() => setShowNotifications(!showNotifications)}>
              <Bell size={22} />
              {unreadCount > 0 && <span className="notif-dot">{unreadCount}</span>}
            </div>

            {showNotifications && (
              <div className="notifications-dropdown">
                <div className="notif-header">
                  <h4>Notifications</h4>
                  {unreadCount > 0 && (
                    <button onClick={handleMarkAllNotificationsRead}>Mark all read</button>
                  )}
                </div>
                <div className="notif-list">
                  {notifications.length === 0 ? (
                    <p className="no-notif">No notifications</p>
                  ) : (
                    notifications.slice(0, 5).map(notif => (
                      <div
                        key={notif.id}
                        className={`notif-item ${notif.read ? "read" : ""}`}
                        onClick={() => handleMarkNotificationRead(notif.id)}
                      >
                        <div className="notif-icon">
                          <Bell size={16} />
                        </div>
                        <div className="notif-content">
                          <strong>{notif.title}</strong>
                          <p>{notif.message}</p>
                          <small>{new Date(notif.created_at).toLocaleDateString()}</small>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        {error && (
          <div className="error-banner">
            <p>{error}</p>
            <button onClick={() => setError("")}>×</button>
          </div>
        )}

        {statusNotice && (
          <div
            className="location-alert"
            style={{ background: "#eaf9f7", color: "#0f766e", border: "1px solid #b6e5e0", justifyContent: "space-between", marginBottom: "16px" }}
          >
            <span>{statusNotice}</span>
            <button
              type="button"
              onClick={() => setStatusNotice("")}
              style={{ background: "none", border: "none", color: "#0f766e", cursor: "pointer", fontSize: "18px" }}
            >
              ×
            </button>
          </div>
        )}

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon pending">
              <Clock size={24} />
            </div>
            <div className="stat-content">
              <h3>{stats.pending}</h3>
              <p>Pending</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon accepted">
              <CheckCircle size={24} />
            </div>
            <div className="stat-content">
              <h3>{stats.accepted}</h3>
              <p>Accepted</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon rejected">
              <XCircle size={24} />
            </div>
            <div className="stat-content">
              <h3>{stats.rejected}</h3>
              <p>Rejected</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon total">
              <Calendar size={24} />
            </div>
            <div className="stat-content">
              <h3>{stats.total}</h3>
              <p>Total</p>
            </div>
          </div>
        </div>

        {/* Appointments Section */}
        <section className="appointments-section">
          <div className="section-header">
            <h2>Appointment Requests</h2>

            <div className="tab-filters">
              {["pending", "accepted", "rejected", "all"].map(tab => (
                <button
                  key={tab}
                  className={`tab-btn ${activeTab === tab ? "active" : ""}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  {tab === "pending" && stats.pending > 0 && (
                    <span className="tab-count">{stats.pending}</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {filteredAppointments.length === 0 ? (
            <div className="empty-state">
              <Calendar size={48} />
              <h3>No {activeTab !== "all" ? activeTab : ""} appointments</h3>
              <p>
                {activeTab === "pending"
                  ? "New appointment requests will appear here."
                  : "Appointments will appear here once booked."}
              </p>
            </div>
          ) : (
            <div className="appointments-list">
              {filteredAppointments.map(apt => (
                <div key={apt.id} className="appointment-card">
                  <div className="appointment-header">
                    <div className="patient-info">
                      <div className="patient-avatar">
                        <User size={20} />
                      </div>
                      <div>
                        <h4>{apt.patient}</h4>
                        <div className="patient-contact">
                          <span><Mail size={14} /> {apt.email}</span>
                          <span><Phone size={14} /> {apt.phone}</span>
                        </div>
                      </div>
                    </div>
                    <span className={`status-badge ${getStatusBadge(apt.status)}`}>
                      {apt.status}
                    </span>
                  </div>

                  <div className="appointment-details">
                    <div className="detail-item">
                      <Calendar size={16} />
                      <span>{apt.date}</span>
                    </div>
                    <div className="detail-item">
                      <Clock size={16} />
                      <span>{apt.time}</span>
                    </div>
                    <div className="detail-item">
                      <MessageSquare size={16} />
                      <span>{apt.notes || "No notes"}</span>
                    </div>
                  </div>

                  {apt.doctor_notes && (
                    <div className="doctor-notes-display">
                      <strong>Your notes:</strong> {apt.doctor_notes}
                    </div>
                  )}

                  {apt.status === "pending" && (
                    <div className="appointment-actions">
                      <button
                        className="action-btn accept"
                        onClick={() => openNotesModal(apt.id, "accepted")}
                        disabled={actionLoading === apt.id}
                      >
                        {actionLoading === apt.id ? (
                          <RefreshCw size={16} className="spin" />
                        ) : (
                          <CheckCircle size={16} />
                        )}
                        <span>Accept</span>
                      </button>
                      <button
                        className="action-btn reject"
                        onClick={() => openNotesModal(apt.id, "rejected")}
                        disabled={actionLoading === apt.id}
                      >
                        {actionLoading === apt.id ? (
                          <RefreshCw size={16} className="spin" />
                        ) : (
                          <XCircle size={16} />
                        )}
                        <span>Reject</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Notes Modal */}
      {notesModal.open && (
        <div className="modal-overlay" onClick={() => setNotesModal({ open: false, appointmentId: null, action: null })}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3>{notesModal.action === "accepted" ? "Accept Appointment" : "Reject Appointment"}</h3>
            <p>Add an optional note for the patient:</p>
            <textarea
              value={doctorNotes}
              onChange={e => setDoctorNotes(e.target.value)}
              placeholder="e.g., Please bring previous medical records..."
              rows={3}
            />
            <div className="modal-actions">
              <button
                className="modal-btn cancel"
                onClick={() => setNotesModal({ open: false, appointmentId: null, action: null })}
              >
                Cancel
              </button>
              <button
                className={`modal-btn ${notesModal.action === "accepted" ? "accept" : "reject"}`}
                onClick={() => handleStatusUpdate(notesModal.appointmentId, notesModal.action, doctorNotes)}
              >
                {notesModal.action === "accepted" ? "Confirm Accept" : "Confirm Reject"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Overlay for mobile sidebar */}
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}
    </div>
  );
}

export default DoctorDashboard;
