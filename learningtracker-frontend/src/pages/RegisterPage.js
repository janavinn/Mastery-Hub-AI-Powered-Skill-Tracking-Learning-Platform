import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AUTH_REGISTER_URL = process.env.REACT_APP_AUTH_REGISTER_URL || 'http://localhost:8080/auth/register';

function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((currentForm) => ({
      ...currentForm,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(AUTH_REGISTER_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          username: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Registration failed');
      }

      setSuccess('Account created! Redirecting to login...');
      setFormData({ name: '', email: '', password: '' });
      setTimeout(() => navigate('/login'), 1500);
    } catch (registerError) {
      setError(registerError.message || 'Unable to register.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-container">
        <div className="auth-sidebar">
          <h1>Join the Hub</h1>
          <p style={{ fontSize: '1.2rem', opacity: 0.9 }}>
            Start your journey toward becoming a tech lead today. Gamified learning at your fingertips.
          </p>
        </div>

        <div className="auth-content">
          <div className="auth-header">
            <h2>Create account</h2>
            <p>Enter your details to get started.</p>
          </div>

          {error ? <div className="auth-alert">{error}</div> : null}
          {success ? <div className="auth-alert" style={{ background: '#dcfce7', color: '#166534' }}>{success}</div> : null}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="John Doe"
                required
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
              />
            </div>

            <button className="btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: '1rem' }} type="submit" disabled={loading}>
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p className="auth-footer">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </main>
  );
}

export default RegisterPage;
