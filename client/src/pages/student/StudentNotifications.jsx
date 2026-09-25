import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AppLayout from '../../components/AppLayout';
import { notificationAPI } from '../../services/api';

const TYPE_ICONS = {
  request_received: '📨',
  request_accepted: '✅',
  request_rejected: '❌',
  session_booked: '📅',
  session_updated: '📋',
  new_message: '💬',
  rating_received: '⭐',
};

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    notificationAPI.getAll()
      .then(r => { setNotifications(r.data.notifications || []); setLoading(false); })
      .catch(() => { setError('Unable to load notifications. Please try again.'); setLoading(false); });
  }, []);

  const markRead = async (n) => {
    if (!n.read) {
      await notificationAPI.markRead(n._id).catch(() => {});
      setNotifications(prev => prev.map(x => x._id === n._id ? { ...x, read: true } : x));
    }
    if (n.link) navigate(n.link);
  };

  const markAll = async () => {
    await notificationAPI.markAllRead().catch(() => {});
    setNotifications(prev => prev.map(x => ({ ...x, read: true })));
  };

  const unread = notifications.filter(n => !n.read).length;

  return (
    <AppLayout>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>Notifications</h1>
          <p>{unread > 0 ? `${unread} unread notification${unread > 1 ? 's' : ''}` : 'You are all caught up!'}</p>
        </div>
        {unread > 0 && (
          <button onClick={markAll} className="btn-outline btn-sm">Mark all read</button>
        )}
      </div>

      {loading && <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner" /></div>}
      {error && <div className="card empty-state" style={{ color: '#ef4444' }}><p>{error}</p></div>}

      {!loading && !error && notifications.length === 0 && (
        <div className="card empty-state">
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔔</div>
          <p>No notifications yet. They will appear here when you receive requests, session updates, and messages.</p>
        </div>
      )}

      {!loading && !error && notifications.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {notifications.map(n => (
            <div
              key={n._id}
              onClick={() => markRead(n)}
              style={{
                background: n.read ? 'white' : '#eff6ff',
                border: `1px solid ${n.read ? '#e2e8f0' : '#bfdbfe'}`,
                borderRadius: '0.75rem',
                padding: '1rem 1.25rem',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                cursor: n.link ? 'pointer' : 'default',
                transition: 'background 0.15s',
              }}
            >
              <div style={{ fontSize: '1.5rem', flexShrink: 0 }}>{TYPE_ICONS[n.type] || '🔔'}</div>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: '0.9rem', color: '#1a202c', margin: 0 }}>{n.message}</p>
                <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>
                  {new Date(n.createdAt).toLocaleString()}
                </p>
              </div>
              {!n.read && (
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#1e3a5f', flexShrink: 0 }} />
              )}
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
