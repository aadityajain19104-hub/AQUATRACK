import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, apiFetch } = useAuth();
  const [depositInfo, setDepositInfo] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/api/deposit/balance')
      .then((data) => setDepositInfo(data))
      .catch((err) => setError(err.message));
  }, [apiFetch]);

  return (
    <main className="page-container">
      <h1>Profile &amp; Security Deposit</h1>

      {error && <div className="alert err">{error}</div>}

      <div className="grid-2">
        <section className="card">
          <h2>Account Details</h2>
          <dl className="info-list">
            <div>
              <dt>Name</dt>
              <dd>{user?.name}</dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>{user?.phone}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{user?.email}</dd>
            </div>
            <div>
              <dt>Role</dt>
              <dd>
                <span className="badge">{user?.role}</span>
              </dd>
            </div>
            <div>
              <dt>Last Delivery Location</dt>
              <dd>{user?.lastUsedLabel || 'Not set yet'}</dd>
            </div>
          </dl>
        </section>

        <section className="card">
          <h2>Deposit Summary</h2>
          <div className="deposit-summary">
            <span>Current Balance</span>
            <strong>₹{depositInfo ? depositInfo.depositBalance : user?.depositBalance ?? 0}</strong>
          </div>
          <p className="muted">
            Status:{' '}
            <span className={`badge ${depositInfo?.depositPaid ? 'ok' : 'err'}`}>
              {depositInfo?.depositPaid ? 'Paid' : 'Unpaid'}
            </span>{' '}
            (Initial Deposit: ₹{depositInfo?.depositAmount ?? user?.depositAmount ?? 500})
          </p>
        </section>
      </div>

      <section className="card">
        <h2>Deposit &amp; Deduction History</h2>
        {!depositInfo ? (
          <p className="muted">Loading transaction ledger...</p>
        ) : depositInfo.transactions.length === 0 ? (
          <p className="muted">No deposit transactions recorded yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Balance After</th>
                  <th>Reason</th>
                </tr>
              </thead>
              <tbody>
                {depositInfo.transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td>{new Date(tx.createdAt).toLocaleString()}</td>
                    <td>
                      <span className={`badge ${tx.type === 'PAY' ? 'ok' : 'err'}`}>
                        {tx.type}
                      </span>
                    </td>
                    <td>{tx.type === 'DEDUCT' ? `-₹${tx.amount}` : `+₹${tx.amount}`}</td>
                    <td>₹{tx.balanceAfter}</td>
                    <td>{tx.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
