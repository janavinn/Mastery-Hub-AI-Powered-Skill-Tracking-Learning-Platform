import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { getUserDisplayName, useAuth } from '../context/AuthContext';

function Navbar() {
    const { isAuthenticated, user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    function handleLogout() {
        logout();
        navigate('/login', { replace: true });
    }

    const displayName = getUserDisplayName(user);
    const initial = displayName ? displayName.charAt(0).toUpperCase() : 'U';

    const navLinks = [
        { path: '/dashboard', label: 'Dashboard' },
        { path: '/skills', label: 'My Roadmap' },
    ];

    return (
        <nav className="topbar">
            <Link to="/" className="topbar-brand">
                <div className="brand-logo">M</div>
                <span>Mastery Hub</span>
            </Link>

            <div className="topbar-links">
                {isAuthenticated ? (
                    <>
                        {navLinks.map((link) => (
                            <Link
                                key={link.path}
                                to={link.path}
                                className={`topbar-link ${location.pathname === link.path ? 'topbar-link--active' : ''}`}
                            >
                                {link.label}
                            </Link>
                        ))}

                        <div className="user-profile-section">
                            <div style={{ marginRight: '15px', color: '#64748b', cursor: 'pointer' }}>🔔</div>
                            <div className="user-avatar" style={{ width: '36px', height: '36px', background: '#6366f1', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                                {initial}
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                <span style={{ fontSize: '0.85rem', fontWeight: '700' }}>{displayName}</span>
                                <span style={{ fontSize: '0.7rem', color: '#64748b' }}>{user?.email}</span>
                            </div>
                            <button onClick={handleLogout} style={{ background: 'none', border: 'none', fontSize: '0.8rem', color: '#64748b', cursor: 'pointer', marginLeft: '10px' }}>▼</button>
                        </div>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="topbar-link">Login</Link>
                        <Link to="/register" className="topbar-link topbar-link--accent">Register</Link>
                    </>
                )}
            </div>
        </nav>
    );
}

export default Navbar;
