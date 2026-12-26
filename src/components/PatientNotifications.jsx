import { useState, useEffect } from "react";
import { Bell, X, CheckCircle, XCircle, Calendar, Clock } from "lucide-react";
import { api, getAuthToken } from "../services/api";

function PatientNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!getAuthToken()) {
      setLoading(false);
      return undefined;
    }
    fetchNotifications();
    // Poll for new notifications every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  async function fetchNotifications() {
    try {
      const data = await api.getNotifications();
      setNotifications(data.notifications || []);
      setUnreadCount(data.unread_count || 0);
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleMarkRead(notificationId) {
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

  async function handleMarkAllRead() {
    try {
      await api.markAllNotificationsRead();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error("Failed to mark all notifications as read:", err);
    }
  }

  function getStatusIcon(type, title) {
    if (title?.toLowerCase().includes("accepted") || title?.toLowerCase().includes("confirmed")) {
      return <CheckCircle size={18} className="notif-type-icon success" />;
    }
    if (title?.toLowerCase().includes("rejected")) {
      return <XCircle size={18} className="notif-type-icon error" />;
    }
    return <Calendar size={18} className="notif-type-icon info" />;
  }

  if (loading) return null;

  return (
    <div className="patient-notifications-wrapper">
      <button
        className="notification-trigger"
        onClick={() => setIsOpen(!isOpen)}
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="notification-badge">{unreadCount}</span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="notification-backdrop" onClick={() => setIsOpen(false)} />
          <div className="notification-panel">
            <div className="notification-panel-header">
              <h3>
                <Bell size={18} />
                Notifications
              </h3>
              {unreadCount > 0 && (
                <button onClick={handleMarkAllRead} className="mark-all-read">
                  Mark all read
                </button>
              )}
            </div>

            <div className="notification-list">
              {notifications.length === 0 ? (
                <div className="no-notifications">
                  <Bell size={32} />
                  <p>No notifications yet</p>
                  <span>Appointment updates will appear here</span>
                </div>
              ) : (
                notifications.map(notif => (
                  <div
                    key={notif.id}
                    className={`notification-item ${notif.read ? "read" : "unread"}`}
                    onClick={() => !notif.read && handleMarkRead(notif.id)}
                  >
                    <div className="notification-icon">
                      {getStatusIcon(notif.type, notif.title)}
                    </div>
                    <div className="notification-content">
                      <h4>{notif.title}</h4>
                      <p>{notif.message}</p>
                      <div className="notification-meta">
                        <Clock size={12} />
                        <span>
                          {new Date(notif.created_at).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    </div>
                    {!notif.read && <span className="unread-dot" />}
                  </div>
                ))
              )}
            </div>

            <button
              className="close-panel"
              onClick={() => setIsOpen(false)}
            >
              <X size={18} />
              Close
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default PatientNotifications;
