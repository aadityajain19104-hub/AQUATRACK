import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [fingerprintNote, setFingerprintNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const loggedInUser = await login(email, password);
      if (loggedInUser.role === 'ADMIN') {
        navigate('/admin');
      } else if (!loggedInUser.depositPaid) {
        navigate('/deposit');
      } else {
        navigate('/chat');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleFingerprint() {
    setFingerprintNote('');
    if (!window.PublicKeyCredential) {
      setFingerprintNote('Biometric login is not supported on this browser. Please sign in with your password.');
      return;
    }
    try {
      const available = await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
      if (!available) {
        setFingerprintNote('No fingerprint/platform authenticator found on this device. Use email & password.');
        return;
      }
      setFingerprintNote('Passkey biometric login is not enrolled for this account yet. Please sign in with email & password.');
    } catch {
      setFingerprintNote('Could not access biometric authenticator. Please sign in with your password.');
    }
  }

  return (
    <main className="page-center">
      <form className="card auth-card" onSubmit={handleSubmit}>
        <h1>Sign In to AquaTrack</h1>
        <p className="muted">Enter your email and password to manage or place water camper orders.</p>

        {error && <div className="alert err">{error}</div>}
        {fingerprintNote && <div className="alert info">{fingerprintNote}</div>}

        <label className="field">
          <span>Email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </label>

        <label className="field">
          <span>Password</span>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </label>

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Signing in...' : 'Log In'}
        </button>

        <button
          type="button"
          className="btn btn-secondary btn-block"
          onClick={handleFingerprint}
        >
          Use Fingerprint
        </button>

        <p className="auth-footer">
          New to AquaTrack? <Link to="/register">Register here</Link>
        </p>
      </form>
    </main>
  );
}
