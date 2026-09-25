import { useState } from 'react';
import AppLayout from '../components/AppLayout';
import { useAuth } from '../context/AuthContext';

export default function Settings() {
  const { user, logout } = useAuth();
  const [confirmLogout, setConfirmLogout] = useState(false);

  return (
    <AppLayout>
      <div className="page-header">
        <h1>Settings</h1>
        <p>Manage your account preferences.</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: 600 }}>
        {/* Account info */}
        <div className="card">
          <h2 style={{ fontWeight: 700, color: '#1e3a5f', marginBottom: '1rem' }}>Account Information</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', background: '#f8fafc', borderRadius: '0.5rem' }}>
              <span style={{ color: '#64748b', fontSize: '0.875rem' }}>Name</span>
              <span style={{ fontWeight: 500 }}>{user?.name}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', background: '#f8fafc', borderRadius: '0.5rem' }}>
              <span style={{ color: '#64748b', fontSize: '0.875rem' }}>Email</span>
              <span style={{ fontWeight: 500 }}>{user?.email}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', background: '#f8fafc', borderRadius: '0.5rem' }}>
              <span style={{ color: '#64748b', fontSize: '0.875rem' }}>Role</span>
              <span className={`badge badge-${user?.role === 'student' ? 'confirmed' : 'accepted'}`} style={{ textTransform: 'capitalize' }}>{user?.role}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', background: '#f8fafc', borderRadius: '0.5rem' }}>
              <span style={{ color: '#64748b', fontSize: '0.875rem' }}>Member since</span>
              <span style={{ fontWeight: 500 }}>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}</span>
            </div>
          </div>
        </div>

        {/* Profile */}
        <div className="card">
          <h2 style={{ fontWeight: 700, color: '#1e3a5f', marginBottom: '0.75rem' }}>Profile</h2>
          <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '1rem' }}>Edit your profile information to improve mentor recommendations and your visibility.</p>
          <a
            href={user?.role === 'student' ? '/student/profile' : '/mentor/profile'}
            className="btn-primary btn-sm"
            style={{ display: 'inline-flex', textDecoration: 'none' }}
          >
            Edit Profile
          </a>
        </div>

        {/* Danger zone */}
        <div className="card" style={{ border: '1px solid #fca5a5' }}>
          <h2 style={{ fontWeight: 700, color: '#dc2626', marginBottom: '0.75rem' }}>Danger Zone</h2>
          {!confirmLogout ? (
            <div>
              <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '1rem' }}>Sign out of your MentorLink account on this device.</p>
              <button onClick={() => setConfirmLogout(true)} style={{ padding: '0.5rem 1.25rem', border: '1.5px solid #dc2626', borderRadius: '0.5rem', background: 'white', color: '#dc2626', fontWeight: 600, cursor: 'pointer' }}>
                Sign Out
              </button>
            </div>
          ) : (
            <div>
              <p style={{ color: '#dc2626', fontWeight: 500, marginBottom: '1rem' }}>Are you sure you want to sign out?</p>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button onClick={logout} style={{ padding: '0.5rem 1.25rem', background: '#dc2626', color: 'white', border: 'none', borderRadius: '0.5rem', fontWeight: 600, cursor: 'pointer' }}>
                  Yes, Sign Out
                </button>
                <button onClick={() => setConfirmLogout(false)} className="btn-outline btn-sm">Cancel</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
