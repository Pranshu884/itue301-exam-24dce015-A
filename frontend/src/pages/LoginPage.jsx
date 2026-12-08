import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;

const LoginPage = () => {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (token) {
      navigate(role === 'doctor' ? '/doctor' : '/my-appointments', {
        replace: true,
      });
    }
  }, [token, role, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      if (mode === 'register') {
        const res = await fetch(`${API_URL}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, phone, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Registration failed.');
        }
        setSuccessMsg('Account created! Please sign in with your credentials.');
        setMode('login');
        setPassword('');
      } else {
        const res = await fetch(`${API_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Invalid login credentials.');
        }
        login(data.user, data.token);
        navigate(data.user.role === 'doctor' ? '/doctor' : '/book');
      }
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page-shell">
      <div className="auth-grid">
        <section className="auth-editorial">
          <div>
            <span className="auth-pill">Multi-Speciality Clinic · CHARUSAT</span>
            <h1>Thoughtful clinical scheduling, without the morning queue.</h1>
            <p style={{ opacity: 0.9, maxWidth: '46ch', fontSize: '1rem' }}>
              MediSlot replaces paper registers with real-time slot verification,
              transparent consultation fees, and instant appointment tracking for
              both in-person and video visits.
            </p>
          </div>

          <div className="clinic-highlights">
            <div>
              <span className="highlight-value">09:00–12:30</span>
              <span className="highlight-label">30-minute morning slots</span>
            </div>
            <div>
              <span className="highlight-value">20% Off</span>
              <span className="highlight-label">Video consultation fee</span>
            </div>
            <div>
              <span className="highlight-value">Zero Clash</span>
              <span className="highlight-label">Verified slot locking</span>
            </div>
          </div>
        </section>

        <section className="card" style={{ alignSelf: 'center' }}>
          <div className="tab-switch">
            <button
              type="button"
              className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
              onClick={() => {
                setMode('login');
                setError('');
                setSuccessMsg('');
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
              onClick={() => {
                setMode('register');
                setError('');
                setSuccessMsg('');
              }}
            >
              Patient Register
            </button>
          </div>

          <form className="form-stack" onSubmit={handleSubmit}>
            {error && <div className="alert alert-error">{error}</div>}
            {successMsg && <div className="alert alert-success">{successMsg}</div>}

            {mode === 'register' && (
              <>
                <div className="field-group">
                  <label htmlFor="name">Full Name</label>
                  <input
                    id="name"
                    type="text"
                    className="input-control"
                    placeholder="e.g. Aarav Patel"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="phone">10-Digit Mobile Number</label>
                  <input
                    id="phone"
                    type="tel"
                    pattern="\d{10}"
                    className="input-control"
                    placeholder="9876543210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>
              </>
            )}

            <div className="field-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                className="input-control"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="field-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                className="input-control"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading
                ? 'Please wait...'
                : mode === 'login'
                ? 'Sign In to MediSlot'
                : 'Create Patient Account'}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
};

export default LoginPage;
