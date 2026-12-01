import { useCallback, useEffect, useRef, useState } from "react";
import { Bell, CalendarDays, Trash2 } from "lucide-react";
import Sidebar from "../components/dashboard/Sidebar";
import { Outlet } from "react-router-dom";
import "../pages/dashboard/Dashboard.css";
import icon from "../assets/icon2.png";
import API_BASE_URL from "../config";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";

function readStoredIds(key) {
  try {
    const saved = localStorage.getItem(key);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Failed to load notification state:", error);
    return [];
  }
}

function DashboardLayout() {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isNotificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationsError, setNotificationsError] = useState("");
  const { user } = useAuth();
  const {
    notifications: activityNotifications,
    markNotificationsRead,
    clearNotifications: clearActivityNotifications,
    setDashboardActive,
  } = useToast();
  const notificationsRef = useRef(null);
  const notificationStorageKey = `dismissed-dashboard-notifications:${user?.userId || user?.username || "account"}`;
  const readNotificationStorageKey = `read-dashboard-notifications:${user?.userId || user?.username || "account"}`;
  const [dismissedNotificationIds, setDismissedNotificationIds] = useState(() => readStoredIds(notificationStorageKey));
  const [readNotificationIds, setReadNotificationIds] = useState(() => readStoredIds(readNotificationStorageKey));

  const toggleSidebar = () => setSidebarOpen(!isSidebarOpen);

  const loadNotifications = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/getReportData`, {
        credentials: "include",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      if (!response.ok) {
        throw new Error(`Failed to load notifications (${response.status})`);
      }

      const cases = await response.json();
      if (!Array.isArray(cases)) {
        throw new Error("Invalid notification data received");
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const upcomingHearings = cases
        .filter((caseItem) => caseItem.next_date)
        .map((caseItem) => {
          const dateValue = String(caseItem.next_date).slice(0, 10);
          const hearingDate = new Date(`${dateValue}T00:00:00`);
          return {
            id: `hearing:${caseItem.nic}:${dateValue}`,
            name: caseItem.name || "Case",
            nic: caseItem.nic,
            date: hearingDate.toLocaleDateString(),
            timestamp: hearingDate.getTime(),
          };
        })
        .filter((notification) =>
          Number.isFinite(notification.timestamp) && notification.timestamp >= today.getTime()
        )
        .sort((a, b) => a.timestamp - b.timestamp);

      setNotifications(upcomingHearings);
    } catch (error) {
      console.error("Failed to load notifications:", error);
      setNotificationsError("Unable to load notifications.");
    } finally {
      setNotificationsLoading(false);
    }
  }, []);

  const toggleNotifications = () => {
    const shouldOpen = !isNotificationsOpen;
    setNotificationsOpen(shouldOpen);
    if (shouldOpen) {
      setNotificationsLoading(true);
      setNotificationsError("");
      loadNotifications();
      markNotificationsRead();

      const readIds = [
        ...new Set([
          ...readNotificationIds,
          ...visibleNotifications.map((notification) => notification.id),
        ]),
      ];
      try {
        localStorage.setItem(readNotificationStorageKey, JSON.stringify(readIds));
        setReadNotificationIds(readIds);
      } catch (error) {
        console.error("Failed to mark notifications as read:", error);
        setNotificationsError("Unable to update notification status.");
      }
    }
  };

  useEffect(() => {
    setDashboardActive(true);
    return () => setDashboardActive(false);
  }, [setDashboardActive]);

  useEffect(() => {
    const closeOnOutsideClick = (event) => {
      if (!notificationsRef.current?.contains(event.target)) {
        setNotificationsOpen(false);
      }
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setNotificationsOpen(false);
    };

    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  const visibleNotifications = notifications.filter(
    (notification) => !dismissedNotificationIds.includes(notification.id)
  );

  const notificationFeed = [
    ...activityNotifications.map((notification) => ({
      id: `activity:${notification.id}`,
      title: notification.title,
      message: notification.message,
      date: new Date(notification.createdAt).toLocaleString(),
      kind: "activity",
      unread: !notification.read,
    })),
    ...visibleNotifications.map((notification) => ({
      ...notification,
      title: "Upcoming hearing",
      message: `${notification.name}${notification.nic ? ` (${notification.nic})` : ""}`,
      kind: "hearing",
      unread: !readNotificationIds.includes(notification.id),
    })),
  ];
  const hasUnreadNotifications = notificationFeed.some((notification) => notification.unread);

  const clearNotifications = () => {
    const clearedIds = [...new Set([
      ...dismissedNotificationIds,
      ...notifications.map((notification) => notification.id),
    ])];
    const readIds = [...new Set([
      ...readNotificationIds,
      ...notifications.map((notification) => notification.id),
    ])];
    try {
      localStorage.setItem(notificationStorageKey, JSON.stringify(clearedIds));
      localStorage.setItem(readNotificationStorageKey, JSON.stringify(readIds));
      setDismissedNotificationIds(clearedIds);
      setReadNotificationIds(readIds);
      clearActivityNotifications();
      setNotificationsError("");
    } catch (error) {
      console.error("Failed to clear notifications:", error);
      setNotificationsError("Unable to clear notifications. Please try again.");
    }
  };

  return (
    <div className={`dashboard-container ${isSidebarOpen ? "sidebar-open" : ""}`}>
      <div className="top-nav">
        <div className="nav-left">
          <button className="menu-toggle" onClick={toggleSidebar} aria-label="Toggle Menu">
            ☰
          </button>
          <img src={icon} alt="App Icon" className="app-icon" />
          <h2 className="nav-title">Case Management System</h2>
        </div>
        <div className="notification-control" ref={notificationsRef}>
          <button
            type="button"
            className="notification-trigger"
            aria-label={`Notifications${hasUnreadNotifications ? ", unread notifications" : ""}`}
            aria-expanded={isNotificationsOpen}
            aria-controls="dashboard-notifications"
            onClick={toggleNotifications}
          >
            <Bell size={21} aria-hidden="true" />
            {hasUnreadNotifications && (
              <span className="notification-unread-dot" aria-hidden="true" />
            )}
          </button>
          {isNotificationsOpen && (
            <section
              className="notification-panel"
              id="dashboard-notifications"
              aria-label="Notifications"
            >
              <div className="notification-panel-header">
                <h3>Notifications</h3>
                <button
                  type="button"
                  className="clear-notifications"
                  onClick={clearNotifications}
                  disabled={notificationFeed.length === 0 || notificationsLoading}
                >
                  <Trash2 size={15} aria-hidden="true" />
                  Clear
                </button>
              </div>
              {notificationsError && (
                <p className="notification-message notification-error" role="alert">
                  {notificationsError}
                </p>
              )}
              {notificationsLoading && notificationFeed.length === 0 ? (
                <p className="notification-message">Loading notifications...</p>
              ) : notificationFeed.length > 0 ? (
                <ul className="notification-list">
                  {notificationFeed.map((notification) => (
                    <li
                      className={`notification-item${notification.unread ? " unread" : ""}`}
                      key={notification.id}
                    >
                      <span className="notification-item-icon">
                        {notification.kind === "hearing" ? (
                          <CalendarDays size={17} aria-hidden="true" />
                        ) : (
                          <Bell size={17} aria-hidden="true" />
                        )}
                      </span>
                      <span className="notification-item-content">
                        <strong>{notification.title}</strong>
                        <span>{notification.message}</span>
                        <time>{notification.date}</time>
                      </span>
                    </li>
                  ))}
                </ul>
              ) : notificationsError ? null : notificationsLoading ? (
                <p className="notification-message">Loading notifications...</p>
              ) : (
                <p className="notification-message">You’re all caught up.</p>
              )}
            </section>
          )}
        </div>
      </div>

      <div className="body-wrapper">
        <Sidebar isOpen={isSidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="main-body" onClick={() => isSidebarOpen && setSidebarOpen(false)}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default DashboardLayout;
