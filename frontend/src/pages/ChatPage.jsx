import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import LeafletMap from '../components/LeafletMap';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../hooks/useSocket';
import { API_URL, DEFAULT_MAP_CENTER, ORDER_OPTIONS } from '../utils/config';

const ACTIVE_STATUSES = ['REQUESTED', 'CONFIRMED', 'EN_ROUTE'];

export default function ChatPage() {
  const { user, token, apiFetch, refreshUser } = useAuth();
  const { socket, connected } = useSocket(token);

  const [messages, setMessages] = useState([]);
  const [orders, setOrders] = useState([]);
  const [selectedOption, setSelectedOption] = useState(null);
  const [locationMode, setLocationMode] = useState('manual');
  const [manualAddress, setManualAddress] = useState('');
  const [pickedCoords, setPickedCoords] = useState({
    lat: DEFAULT_MAP_CENTER[0],
    lng: DEFAULT_MAP_CENTER[1],
  });
  const [pickLabel, setPickLabel] = useState('Pinned map location');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [banner, setBanner] = useState('');
  const bottomRef = useRef(null);

  const activeOrder = useMemo(
    () => orders.find((o) => ACTIVE_STATUSES.includes(o.status)) || null,
    [orders]
  );

  const sortedMessages = useMemo(
    () => [...messages].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)),
    [messages]
  );

  const loadChatAndOrders = useCallback(async () => {
    if (!user) return;
    try {
      const [chatData, ordersData] = await Promise.all([
        apiFetch(`/api/chat/${user.id}`),
        apiFetch('/api/orders/mine'),
      ]);
      setMessages(chatData.messages || []);
      setOrders(ordersData.orders || []);
    } catch (err) {
      setError(err.message);
    }
  }, [apiFetch, user]);

  useEffect(() => {
    loadChatAndOrders();
  }, [loadChatAndOrders]);

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [sortedMessages.length]);

  useEffect(() => {
    if (!socket) return undefined;

    const handleNewMessage = ({ message }) => {
      setMessages((prev) => {
        if (prev.some((m) => m.id === message.id)) return prev;
        return [...prev, message];
      });
    };

    const handleOrderUpdated = ({ order }) => {
      setOrders((prev) => {
        const exists = prev.some((o) => o.id === order.id);
        return exists ? prev.map((o) => (o.id === order.id ? order : o)) : [order, ...prev];
      });
    };

    const handleOrderReached = ({ message }) => {
      setBanner(message);
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('AquaTrack Delivery Arrived', { body: message });
      }
    };

    socket.on('chat:message', handleNewMessage);
    socket.on('order:updated', handleOrderUpdated);
    socket.on('order:reached', handleOrderReached);

    return () => {
      socket.off('chat:message', handleNewMessage);
      socket.off('order:updated', handleOrderUpdated);
      socket.off('order:reached', handleOrderReached);
    };
  }, [socket]);

  function openOrderModal(option) {
    setError('');
    setSelectedOption(option);
    if (user?.lastUsedLabel && Number.isFinite(user.lastUsedLat) && Number.isFinite(user.lastUsedLng)) {
      setLocationMode('last');
    } else {
      setLocationMode('manual');
    }
  }

  async function handleConfirmOrder(e) {
    e.preventDefault();
    if (!selectedOption) return;

    let locationLat = DEFAULT_MAP_CENTER[0];
    let locationLng = DEFAULT_MAP_CENTER[1];
    let locationLabel = '';

    if (locationMode === 'last') {
      locationLat = user.lastUsedLat;
      locationLng = user.lastUsedLng;
      locationLabel = user.lastUsedLabel;
    } else if (locationMode === 'map') {
      locationLat = pickedCoords.lat;
      locationLng = pickedCoords.lng;
      locationLabel = pickLabel.trim() || `Pin (${pickedCoords.lat}, ${pickedCoords.lng})`;
    } else {
      locationLabel = manualAddress.trim();
    }

    if (!locationLabel) {
      setError('Please enter a delivery address.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const data = await apiFetch('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          type: selectedOption.type,
          locationLat,
          locationLng,
          locationLabel,
        }),
      });
      setOrders((prev) => [data.order, ...prev]);
      if (data.messages) {
        setMessages((prev) => {
          const ids = new Set(prev.map((m) => m.id));
          return [...prev, ...data.messages.filter((m) => !ids.has(m.id))];
        });
      }
      setSelectedOption(null);
      setManualAddress('');
      await refreshUser();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDownloadInvoice(invoiceUrl) {
    try {
      const res = await fetch(`${API_URL}${invoiceUrl}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        credentials: 'include',
      });
      if (!res.ok) {
        throw new Error('Could not download invoice PDF');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `aquatrack-invoice.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    }
  }

  const mapMarkers = useMemo(() => {
    if (!activeOrder) return [];
    return [
      {
        id: activeOrder.id,
        lat: activeOrder.locationLat,
        lng: activeOrder.locationLng,
        popupText: `Active order: ${activeOrder.status}`,
      },
    ];
  }, [activeOrder]);

  return (
    <main className="chat-screen">
      <div className="chat-map-bg" aria-hidden="true">
        <LeafletMap
          center={
            activeOrder
              ? [activeOrder.locationLat, activeOrder.locationLng]
              : DEFAULT_MAP_CENTER
          }
          markers={mapMarkers}
          interactive={false}
        />
        <div className="chat-map-scrim" />
      </div>

      <section className="chat-foreground">
        <div className="chat-header-bar">
          <div>
            <strong>Guided Order Chat</strong>
            <span className={`badge ${connected ? 'ok' : 'err'}`}>
              {connected ? 'Live' : 'Reconnecting'}
            </span>
          </div>
          {activeOrder && (
            <span className="badge">
              Active: {activeOrder.type} — {activeOrder.status}
            </span>
          )}
        </div>

        {banner && (
          <div className="alert info">
            <strong>Delivery Alert:</strong> {banner}
          </div>
        )}
        {error && <div className="alert err">{error}</div>}

        <div className="chat-messages">
          {sortedMessages.length === 0 ? (
            <div className="bubble system">
              Welcome to AquaTrack, {user?.name}! Tap one of the quick actions below whenever you need water.
            </div>
          ) : (
            sortedMessages.map((msg) => {
              const roleClass =
                msg.sender === 'USER'
                  ? 'user'
                  : msg.messageType === 'INVOICE'
                    ? 'invoice'
                    : 'system';

              return (
                <div key={msg.id} className={`bubble ${roleClass}`}>
                  <p>{msg.body}</p>
                  {msg.messageType === 'INVOICE' && msg.invoiceUrl && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => handleDownloadInvoice(msg.invoiceUrl)}
                    >
                      Download Invoice (PDF)
                    </button>
                  )}
                  <span className="bubble-time">
                    {new Date(msg.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        <div className="chat-actions-bar">
          {activeOrder ? (
            <p className="muted active-order-note">
              Order #{activeOrder.id.slice(0, 8).toUpperCase()} is currently <strong>{activeOrder.status}</strong>.
              Quick actions unlock once it is delivered or cancelled.
            </p>
          ) : (
            <div className="quick-actions-grid">
              {ORDER_OPTIONS.map((opt) => (
                <button
                  key={opt.type}
                  type="button"
                  className="btn btn-primary quick-btn"
                  onClick={() => openOrderModal(opt)}
                >
                  <span>{opt.label}</span>
                  <small>₹{opt.price}</small>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {selectedOption && (
        <div className="modal-backdrop" onClick={() => setSelectedOption(null)}>
          <form className="card modal-card" onClick={(e) => e.stopPropagation()} onSubmit={handleConfirmOrder}>
            <h2>Confirm Order</h2>
            <p className="muted">
              <strong>{selectedOption.shortLabel}</strong> — ₹{selectedOption.price}
            </p>
            <p className="small-note">{selectedOption.description}</p>

            <div className="location-tabs">
              {user?.lastUsedLabel && (
                <button
                  type="button"
                  className={`tab-btn ${locationMode === 'last' ? 'active' : ''}`}
                  onClick={() => setLocationMode('last')}
                >
                  Last Used
                </button>
              )}
              <button
                type="button"
                className={`tab-btn ${locationMode === 'map' ? 'active' : ''}`}
                onClick={() => setLocationMode('map')}
              >
                Pick on Map
              </button>
              <button
                type="button"
                className={`tab-btn ${locationMode === 'manual' ? 'active' : ''}`}
                onClick={() => setLocationMode('manual')}
              >
                Enter Manually
              </button>
            </div>

            {locationMode === 'last' && (
              <div className="alert info">
                <strong>Last used address:</strong> {user.lastUsedLabel} (
                {user.lastUsedLat?.toFixed(4)}, {user.lastUsedLng?.toFixed(4)})
              </div>
            )}

            {locationMode === 'map' && (
              <div className="map-picker-box">
                <p className="small-note">Click anywhere on the map to drop your delivery pin:</p>
                <div className="mini-map-wrap">
                  <LeafletMap
                    center={[pickedCoords.lat, pickedCoords.lng]}
                    pickLocation
                    pickedCoords={pickedCoords}
                    onPickCoords={setPickedCoords}
                  />
                </div>
                <label className="field">
                  <span>Landmark / Label ({pickedCoords.lat}, {pickedCoords.lng})</span>
                  <input
                    type="text"
                    value={pickLabel}
                    onChange={(e) => setPickLabel(e.target.value)}
                    placeholder="Near Temple Gate"
                  />
                </label>
              </div>
            )}

            {locationMode === 'manual' && (
              <label className="field">
                <span>Delivery Address</span>
                <input
                  type="text"
                  required
                  value={manualAddress}
                  onChange={(e) => setManualAddress(e.target.value)}
                  placeholder="House 14, Main Market Road"
                />
              </label>
            )}

            {error && <div className="alert err">{error}</div>}

            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setSelectedOption(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Placing Order...' : 'Confirm Order'}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
