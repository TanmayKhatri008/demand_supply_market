import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { notificationsAPI } from '../api/axios';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [unreadCount, setUnreadCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (user) {
      notificationsAPI.getAll({ limit: 1 })
        .then(res => setUnreadCount(res.data.unreadCount))
        .catch(() => {});
    }
  }, [user, location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getNavLinks = () => {
    if (!user) return [];
    switch (user.role) {
      case 'seeker':
        return [
          { to: '/seeker/dashboard', label: '📊 Dashboard' },
          { to: '/seeker/jobs', label: '💼 Jobs' },
          { to: '/seeker/applications', label: '📋 Applications' },
          { to: '/seeker/skill-gap', label: '🎯 Skill Gap' },
          { to: '/seeker/profile', label: '👤 Profile' }
        ];
      case 'employer':
        return [
          { to: '/employer/dashboard', label: '📊 Dashboard' },
          { to: '/employer/post-job', label: '➕ Post Job' },
          { to: '/employer/feedback', label: '💬 Feedback' }
        ];
      case 'admin':
        return [
          { to: '/admin/dashboard', label: '📊 Dashboard' },
          { to: '/admin/employers', label: '🏢 Employers' },
          { to: '/admin/placements', label: '🎓 Placements' },
          { to: '/admin/analytics', label: '📈 Analytics' }
        ];
      default:
        return [];
    }
  };

  return (
    <nav style={{
      background: 'rgba(17, 24, 39, 0.95)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid var(--border-color)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      padding: '0 24px'
    }}>
      <div style={{
        maxWidth: 1280,
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 64
      }}>
        <Link to={user ? `/${user.role}/dashboard` : '/login'} style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          textDecoration: 'none'
        }}>
          <span style={{
            fontSize: 24,
            background: 'var(--gradient-blue)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontWeight: 800
          }}>⚡</span>
          <span style={{
            fontSize: 18,
            fontWeight: 700,
            background: 'var(--gradient-blue)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>PlaceMe</span>
          {user && (
            <span className="badge" style={{
              background: user.role === 'admin' ? 'rgba(239, 68, 68, 0.15)' :
                         user.role === 'employer' ? 'rgba(245, 158, 11, 0.15)' :
                         'rgba(59, 130, 246, 0.15)',
              color: user.role === 'admin' ? 'var(--accent-red)' :
                     user.role === 'employer' ? 'var(--accent-orange)' :
                     'var(--accent-blue)',
              fontSize: 10,
              padding: '2px 8px'
            }}>{user.role}</span>
          )}
        </Link>

        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {getNavLinks().map(link => (
              <Link
                key={link.to}
                to={link.to}
                style={{
                  padding: '8px 14px',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: 13,
                  fontWeight: 500,
                  color: location.pathname === link.to ? 'white' : 'var(--text-secondary)',
                  background: location.pathname === link.to ? 'rgba(59, 130, 246, 0.2)' : 'transparent',
                  textDecoration: 'none',
                  transition: 'var(--transition-fast)',
                  whiteSpace: 'nowrap'
                }}
              >{link.label}</Link>
            ))}

            <Link to="/notifications" style={{
              position: 'relative',
              padding: '8px 12px',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-secondary)',
              textDecoration: 'none',
              fontSize: 16
            }}>
              🔔
              {unreadCount > 0 && (
                <span style={{
                  position: 'absolute',
                  top: 4,
                  right: 4,
                  width: 18,
                  height: 18,
                  background: 'var(--accent-red)',
                  borderRadius: '50%',
                  fontSize: 10,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  color: 'white'
                }}>{unreadCount > 9 ? '9+' : unreadCount}</span>
              )}
            </Link>

            <div style={{ width: 1, height: 24, background: 'var(--border-color)', margin: '0 8px' }} />

            <span style={{ fontSize: 13, color: 'var(--text-secondary)', maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user.name}
            </span>

            <button onClick={handleLogout} className="btn btn-sm btn-secondary" style={{ marginLeft: 8 }}>
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
