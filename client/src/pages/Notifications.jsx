import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { notificationsAPI } from '../api/axios';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      const res = await notificationsAPI.getAll({ limit: 50 });
      setNotifications(res.data.notifications);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleRead = async (notif) => {
    if (!notif.isRead) {
      await notificationsAPI.markRead(notif._id);
      setNotifications(prev => prev.map(n => n._id === notif._id ? { ...n, isRead: true } : n));
    }
    if (notif.link) navigate(notif.link);
  };

  const handleMarkAllRead = async () => {
    await notificationsAPI.markAllRead();
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const timeAgo = (date) => {
    const diff = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  const getIcon = (type) => {
    const icons = { job_match: '💼', application_update: '📋', new_applicant: '👤', employer_approved: '✅', employer_rejected: '❌', new_job: '🆕', feedback: '💬', system: '🔔' };
    return icons[type] || '🔔';
  };

  if (loading) return <div className="loading-page"><div className="spinner" /><p>Loading notifications...</p></div>;

  return (
    <div className="page">
      <div className="container">
        <div className="flex-between page-header">
          <div>
            <h1 className="page-title">Notifications</h1>
            <p className="page-subtitle">{notifications.filter(n => !n.isRead).length} unread notifications</p>
          </div>
          <button onClick={handleMarkAllRead} className="btn btn-secondary btn-sm">Mark All Read</button>
        </div>

        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          {notifications.length === 0 ? (
            <div className="empty-state">
              <div className="icon">🔔</div>
              <h3>No notifications yet</h3>
              <p>You'll see notifications here when there are updates</p>
            </div>
          ) : notifications.map((notif, idx) => (
            <div
              key={notif._id}
              className={`notification-item ${!notif.isRead ? 'unread' : ''}`}
              onClick={() => handleRead(notif)}
              style={{ animationDelay: `${idx * 0.05}s`, animation: 'fadeInUp 0.3s ease forwards' }}
            >
              {!notif.isRead && <div className="notification-dot" />}
              <span style={{ fontSize: 24, flexShrink: 0 }}>{getIcon(notif.type)}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 2 }}>{notif.title}</div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{notif.message}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{timeAgo(notif.createdAt)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
