import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header style={styles.header}>
      <div className="container" style={styles.inner}>
        <Link to="/" style={styles.brand}>
          <span style={styles.logo}>◆</span>
          <span style={styles.brandText}>NoteVault</span>
        </Link>
        {user && (
          <div style={styles.right}>
            <span style={styles.greeting}>{user.name}</span>
            <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

const styles = {
  header: {
    borderBottom: '1px solid var(--border)',
    background: 'rgba(14, 15, 17, 0.85)',
    backdropFilter: 'blur(12px)',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },
  inner: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 60,
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    textDecoration: 'none',
    color: 'var(--text)',
  },
  logo: {
    fontSize: '1.3rem',
    color: 'var(--accent)',
  },
  brandText: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.25rem',
    letterSpacing: '-0.01em',
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  greeting: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
  },
};
