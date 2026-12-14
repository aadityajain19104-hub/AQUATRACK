import { useCallback, useEffect, useMemo, useState } from 'react';
import LeafletMap from '../components/LeafletMap';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../hooks/useSocket';
import { DEFAULT_MAP_CENTER } from '../utils/config';

const ACTIVE_STATUSES = ['REQUESTED', 'CONFIRMED', 'EN_ROUTE'];

export default function AdminDashboardPage() {
  const { token, apiFetch } = useAuth();
  const { socket, connected } = useSocket(token);

  const [orders, setOrders] = useState([]);
  const [campers, setCampers] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [selectedCamperId, setSelectedCamperId] = useState('');
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const fetchDashboardData = useCallback(async () => {
    try {
      const [ordersData, campersData] = await Promise.all([
        apiFetch('/api/orders'),
        apiFetch('/api/campers'),
      ]);
      setOrders(ordersData.orders || []);
      setCampers(campersData.campers || []);
    } catch (err) {
      setError(err.message);
    }
  }, [apiFetch]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Refetch active orders whenever Socket.io connects/reconnects so no pins are missed
  useEffect(() => {
    if (!socket) return undefined;

    const handleConnect = () => {
      fetchDashboardData();
    };

    const handleOrderNew = ({ order }) => {
      setOrders((prev) => {
        if (prev.some((o) => o.id === order.id)) return prev;
        return [order, ...prev];
      });
    };

    const handleOrderUpdated = ({ order }) => {
      setOrders((prev) => {
        if (!ACTIVE_STATUSES.includes(order.status)) {
          return prev.filter((o) => o.id !== order.id);
        }
        const exists = prev.some((o) => o.id === order.id);
        return exists ? prev.map((o) => (o.id === order.id ? order : o)) : [order, ...prev];
      });
    };

    socket.on('connect', handleConnect);
    socket.on('order:new', handleOrderNew);
    socket.on('order:updated', handleOrderUpdated);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('order:new', handleOrderNew);
      socket.off('order:updated', handleOrderUpdated);
    };
  }, [socket, fetchDashboardData]);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || orders[0] || null,
    [orders, selectedOrderId]
  );

  const availableCampers = useMemo(
    () => campers.filter((c) => c.status === 'AVAILABLE'),
    [campers]
  );

  const markers = useMemo(
    () =>
      orders.map((order) => ({
        id: order.id,
        lat: order.locationLat,
        lng: order.locationLng,
        popupText: `<strong>${order.user?.name || 'Customer'}</strong><br/>${order.type} (${order.status})<br/>${order.locationLabel}`,
      })),
    [orders]
  );

  async function updateStatus(orderId, status) {
    setError('');
    setBusyId(orderId);
    try {
      const payload = { status };
      if (selectedCamperId) {
        payload.camperId = selectedCamperId;
      }
      const data = await apiFetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      if (!ACTIVE_STATUSES.includes(data.order.status)) {
        setOrders((prev) => prev.filter((o) => o.id !== orderId));
      } else {
        setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
      }
      setSelectedCamperId('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function triggerReached(orderId) {
    setError('');
    setBusyId(orderId);
    try {
      await apiFetch(`/api/orders/${orderId}/reached`, { method: 'POST' });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <main className="page-container">
      <div className="page-header-row">
        <div>
          <h1>Admin Live Delivery Map</h1>
          <p className="muted">Click a map pin or order card to update status, notify arrival, or call the customer.</p>
        </div>
        <span className={`badge ${connected ? 'ok' : 'err'}`}>
          Socket: {connected ? 'Live' : 'Disconnected'}
        </span>
      </div>

      {error && <div className="alert err">{error}</div>}

      <div className="admin-grid">
        <section className="card map-panel">
          <LeafletMap
            center={DEFAULT_MAP_CENTER}
            markers={markers}
            onSelectMarker={(m) => setSelectedOrderId(m.id)}
          />
        </section>

        <section className="admin-side">
          {selectedOrder ? (
            <div className="card">
              <div className="review-top">
                <h2>Order #{selectedOrder.id.slice(0, 8).toUpperCase()}</h2>
                <span className="badge">{selectedOrder.status}</span>
              </div>
              <dl className="info-list">
                <div>
                  <dt>Customer</dt>
                  <dd>{selectedOrder.user?.name}</dd>
                </div>
                <div>
                  <dt>Phone</dt>
                  <dd>{selectedOrder.user?.phone}</dd>
                </div>
                <div>
                  <dt>Order Type</dt>
                  <dd>{selectedOrder.type} (₹{selectedOrder.amount})</dd>
                </div>
                <div>
                  <dt>Location</dt>
                  <dd>{selectedOrder.locationLabel}</dd>
                </div>
                <div>
                  <dt>Requested At</dt>
                  <dd>{new Date(selectedOrder.createdAt).toLocaleString()}</dd>
                </div>
              </dl>

              <label className="field">
                <span>Link Camper ID (optional)</span>
                <select
                  value={selectedCamperId}
                  onChange={(e) => setSelectedCamperId(e.target.value)}
                >
                  <option value="">-- Select available camper --</option>
                  {availableCampers.map((c) => (
                    <option key={c.id} value={c.id}>
                      Camper {c.id.slice(0, 8)}
                    </option>
                  ))}
                </select>
              </label>

              <div className="action-btn-group">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={busyId === selectedOrder.id}
                  onClick={() => updateStatus(selectedOrder.id, 'CONFIRMED')}
                >
                  Confirm
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={busyId === selectedOrder.id}
                  onClick={() => updateStatus(selectedOrder.id, 'EN_ROUTE')}
                >
                  En Route
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={busyId === selectedOrder.id}
                  onClick={() => triggerReached(selectedOrder.id)}
                >
                  Reached at your place
                </button>
                <button
                  type="button"
                  className="btn btn-success btn-sm"
                  disabled={busyId === selectedOrder.id}
                  onClick={() => updateStatus(selectedOrder.id, 'DELIVERED')}
                >
                  Delivered
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  disabled={busyId === selectedOrder.id}
                  onClick={() => updateStatus(selectedOrder.id, 'CANCELLED')}
                >
                  Cancel
                </button>
                {selectedOrder.user?.phone && (
                  <a
                    href={`tel:${selectedOrder.user.phone}`}
                    className="btn btn-secondary btn-sm"
                  >
                    Call user
                  </a>
                )}
              </div>
            </div>
          ) : (
            <div className="card">
              <p className="muted">No active orders right now.</p>
            </div>
          )}

          <div className="card">
            <h3>Active Orders ({orders.length})</h3>
            {orders.length === 0 ? (
              <p className="muted">Waiting for new requests...</p>
            ) : (
              <ul className="order-list">
                {orders.map((order) => (
                  <li key={order.id}>
                    <button
                      type="button"
                      className={`order-list-btn ${selectedOrder?.id === order.id ? 'active' : ''}`}
                      onClick={() => setSelectedOrderId(order.id)}
                    >
                      <span>
                        <strong>{order.user?.name}</strong> — {order.type}
                      </span>
                      <span className="badge">{order.status}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
