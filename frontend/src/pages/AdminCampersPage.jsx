import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../utils/config';

export default function AdminCampersPage() {
  const { token, apiFetch } = useAuth();
  const [campers, setCampers] = useState([]);
  const [users, setUsers] = useState([]);
  const [assignTargets, setAssignTargets] = useState({});
  const [deductForm, setDeductForm] = useState({ userId: '', amount: '100', reason: '' });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [creating, setCreating] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [camperData, userData] = await Promise.all([
        apiFetch('/api/campers'),
        apiFetch('/api/users'),
      ]);
      setCampers(camperData.campers || []);
      setUsers(userData.users || []);
    } catch (err) {
      setError(err.message);
    }
  }, [apiFetch]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleCreateCamper() {
    setError('');
    setNotice('');
    setCreating(true);
    try {
      await apiFetch('/api/campers', { method: 'POST' });
      setNotice('New camper created and QR code generated.');
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  }

  async function handleDownloadQr(camperId) {
    setError('');
    try {
      const res = await fetch(`${API_URL}/api/campers/${camperId}/qr`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Could not download QR code');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `camper-${camperId.slice(0, 8)}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAssign(camperId) {
    const userId = assignTargets[camperId];
    if (!userId) {
      setError('Select a user first before assigning a camper.');
      return;
    }
    setError('');
    setNotice('');
    try {
      await apiFetch(`/api/campers/${camperId}/assign`, {
        method: 'PATCH',
        body: JSON.stringify({ userId }),
      });
      setNotice('Camper assigned.');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleReturn(camperId) {
    setError('');
    setNotice('');
    try {
      await apiFetch(`/api/campers/${camperId}/return`, { method: 'PATCH' });
      setNotice('Camper returned and history closed.');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDamage(camperId) {
    const amountStr = window.prompt('Enter deposit deduction amount (₹), or 0 for none:', '150');
    if (amountStr === null) return;
    const reason = window.prompt('Enter damage reason:', 'Camper cracked / tap broken') || 'Camper damaged';
    setError('');
    setNotice('');
    try {
      await apiFetch(`/api/campers/${camperId}/damage`, {
        method: 'PATCH',
        body: JSON.stringify({ deductionAmount: Number(amountStr) || 0, reason }),
      });
      setNotice('Camper marked as DAMAGED.');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeductDeposit(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      await apiFetch('/api/deposit/deduct', {
        method: 'POST',
        body: JSON.stringify({
          userId: deductForm.userId,
          amount: Number(deductForm.amount),
          reason: deductForm.reason,
        }),
      });
      setNotice('Security deposit deduction recorded.');
      setDeductForm({ userId: '', amount: '100', reason: '' });
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="page-container">
      <div className="page-header-row">
        <div>
          <h1>Camper Inventory &amp; QR Tracking</h1>
          <p className="muted">Generate unique QR-coded campers, assign/return holders, and manage deposit deductions.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={handleCreateCamper} disabled={creating}>
          {creating ? 'Adding...' : '+ Add Camper'}
        </button>
      </div>

      {error && <div className="alert err">{error}</div>}
      {notice && <div className="alert ok">{notice}</div>}

      <section className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Camper ID</th>
                <th>Status</th>
                <th>Current Holder</th>
                <th>Assigned At</th>
                <th>QR Code</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {campers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="muted">
                    No campers yet. Click "+ Add Camper" to generate your first QR-coded camper.
                  </td>
                </tr>
              ) : (
                campers.map((camper) => (
                  <tr key={camper.id}>
                    <td>
                      <code>{camper.id.slice(0, 8)}</code>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          camper.status === 'AVAILABLE'
                            ? 'ok'
                            : camper.status === 'DAMAGED'
                              ? 'err'
                              : ''
                        }`}
                      >
                        {camper.status}
                      </span>
                    </td>
                    <td>{camper.assignedToUser ? camper.assignedToUser.name : 'In Warehouse'}</td>
                    <td>{camper.assignedAt ? new Date(camper.assignedAt).toLocaleString() : '—'}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleDownloadQr(camper.id)}
                      >
                        Download QR
                      </button>
                    </td>
                    <td>
                      <div className="inline-actions">
                        {camper.status === 'AVAILABLE' && (
                          <>
                            <select
                              value={assignTargets[camper.id] || ''}
                              onChange={(e) =>
                                setAssignTargets((prev) => ({
                                  ...prev,
                                  [camper.id]: e.target.value,
                                }))
                              }
                            >
                              <option value="">Select user</option>
                              {users.map((u) => (
                                <option key={u.id} value={u.id}>
                                  {u.name}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => handleAssign(camper.id)}
                            >
                              Assign
                            </button>
                          </>
                        )}
                        {camper.status === 'ASSIGNED' && (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => handleReturn(camper.id)}
                          >
                            Return
                          </button>
                        )}
                        {camper.status !== 'DAMAGED' && (
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDamage(camper.id)}
                          >
                            Damage
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h2>Direct Security Deposit Deduction</h2>
        <form className="deduct-form" onSubmit={handleDeductDeposit}>
          <select
            required
            value={deductForm.userId}
            onChange={(e) => setDeductForm((prev) => ({ ...prev, userId: e.target.value }))}
          >
            <option value="">Select customer</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} (Balance: ₹{u.depositBalance})
              </option>
            ))}
          </select>
          <input
            type="number"
            min="1"
            required
            value={deductForm.amount}
            onChange={(e) => setDeductForm((prev) => ({ ...prev, amount: e.target.value }))}
            placeholder="Amount"
          />
          <input
            type="text"
            required
            value={deductForm.reason}
            onChange={(e) => setDeductForm((prev) => ({ ...prev, reason: e.target.value }))}
            placeholder="Reason (e.g. Damaged tap)"
          />
          <button type="submit" className="btn btn-danger">
            Deduct Deposit
          </button>
        </form>
      </section>
    </main>
  );
}
