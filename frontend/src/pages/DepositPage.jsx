import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function DepositPage() {
  const { user, apiFetch, setUser } = useAuth();
  const navigate = useNavigate();
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState('');

  if (user && user.role === 'ADMIN') {
    return <Navigate to="/admin" replace />;
  }

  if (user && user.depositPaid) {
    return <Navigate to="/chat" replace />;
  }

  async function handlePayDeposit() {
    setError('');
    setPaying(true);
    try {
      const data = await apiFetch('/api/deposit/pay', { method: 'POST' });
      setUser((prev) => ({
        ...prev,
        ...data.user,
      }));
      navigate('/chat');
    } catch (err) {
      setError(err.message);
    } finally {
      setPaying(false);
    }
  }

  return (
    <main className="page-center">
      <section className="card auth-card">
        <span className="badge">Step 1 — Security Deposit</span>
        <h1>One-Time Refundable Security Deposit</h1>
        <p className="muted">
          Every AquaTrack water camper is QR-tracked and maintained cleanly for all households. Before placing
          your first order, a refundable security deposit covers camper safety and damage protection.
        </p>

        <div className="deposit-summary">
          <span>Deposit Amount</span>
          <strong>₹{user?.depositAmount || 500}</strong>
        </div>

        <p className="small-note">
          Demo Mode: Clicking Pay Now records your simulated deposit immediately with no external payment gateway.
        </p>

        {error && <div className="alert err">{error}</div>}

        <button
          type="button"
          className="btn btn-primary btn-block"
          onClick={handlePayDeposit}
          disabled={paying}
        >
          {paying ? 'Processing...' : `Pay Now (₹${user?.depositAmount || 500})`}
        </button>
      </section>
    </main>
  );
}
