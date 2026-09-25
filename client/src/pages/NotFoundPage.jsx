import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NotFoundPage() {
  const { user } = useAuth();
  const dashLink = user
    ? (user.role === 'student' ? '/student/dashboard' : '/mentor/dashboard')
    : '/';

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div style={{ textAlign: 'center', maxWidth: 400 }}>
        <img src="/logo.png" alt="MentorLink" style={{ width: 64, height: 64, borderRadius: '0.75rem', objectFit: 'cover', marginBottom: '1.5rem' }} />
        <h1 style={{ fontSize: '5rem', fontWeight: 800, color: '#1e3a5f', lineHeight: 1 }}>404</h1>
        <p style={{ fontSize: '1.25rem', fontWeight: 600, color: '#1e3a5f', marginTop: '0.5rem' }}>Page not found</p>
        <p style={{ color: '#64748b', marginTop: '0.75rem', lineHeight: 1.6 }}>The page you are looking for doesn't exist or has been moved.</p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '2rem', flexWrap: 'wrap' }}>
          <Link to={dashLink} className="btn-primary">Go to Dashboard</Link>
          <Link to="/" className="btn-outline">Home</Link>
        </div>
      </div>
    </div>
  );
}
