import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(form);
      navigate('/deposit');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page-center">
      <form className="card auth-card" onSubmit={handleSubmit}>
        <h1>Create Your Account</h1>
        <p className="muted">Sign up once to order water campers with live tracking and automated invoices.</p>

        {error && <div className="alert err">{error}</div>}

        <label className="field">
          <span>Full Name</span>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => updateField('name', e.target.value)}
            placeholder="Ramesh Kumar"
          />
        </label>

        <label className="field">
          <span>Phone Number</span>
          <input
            type="tel"
            required
            value={form.phone}
            onChange={(e) => updateField('phone', e.target.value)}
            placeholder="+919876543210"
          />
        </label>

        <label className="field">
          <span>Email</span>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => updateField('email', e.target.value)}
            placeholder="ramesh@example.com"
          />
        </label>

        <label className="field">
          <span>Password (min 6 characters)</span>
          <input
            type="password"
            minLength={6}
            required
            value={form.password}
            onChange={(e) => updateField('password', e.target.value)}
            placeholder="Choose a strong password"
          />
        </label>

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Creating account...' : 'Register'}
        </button>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </main>
  );
}
