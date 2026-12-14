import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const SAMPLE_REVIEWS = [
  {
    id: 1,
    author: 'Ramesh Choudhary',
    area: 'Ward 4, Main Market',
    rating: '5 / 5',
    text: 'No more calling three times to ask where the camper is. Two taps in the chat and I get updates right until delivery.',
  },
  {
    id: 2,
    author: 'Sunita Verma',
    area: 'Station Road',
    rating: '5 / 5',
    text: 'The security deposit balance and QR camper tracking make everything transparent. Downloading the PDF invoice takes one click.',
  },
  {
    id: 3,
    author: 'Vikram Singh',
    area: 'Green Park Colony',
    rating: '4.9 / 5',
    text: 'Super convenient for weekly camper exchanges. Last-used address saves time every single order.',
  },
];

export default function ReviewsPage() {
  const { user } = useAuth();

  return (
    <main className="page-container">
      <section className="hero-card">
        <span className="badge">Village-Scale Smart Water Delivery</span>
        <h1>Fresh Water Campers, Tracked From Dispatch to Doorstep</h1>
        <p className="muted">
          AquaTrack replaces chaotic phone-call ordering with a guided chat flow, live delivery map tracking,
          QR-tagged camper inventory, and instant PDF invoices.
        </p>

        <div className="hero-actions">
          {user ? (
            <Link
              to={user.role === 'ADMIN' ? '/admin' : user.depositPaid ? '/chat' : '/deposit'}
              className="btn btn-primary"
            >
              Open Dashboard
            </Link>
          ) : (
            <>
              <Link to="/register" className="btn btn-primary">
                Create Account
              </Link>
              <Link to="/login" className="btn btn-secondary">
                Sign In
              </Link>
            </>
          )}
        </div>
      </section>

      <section className="reviews-section">
        <h2>What Customers Say</h2>
        <div className="grid-3">
          {SAMPLE_REVIEWS.map((review) => (
            <article key={review.id} className="card review-card">
              <div className="review-top">
                <strong>{review.author}</strong>
                <span className="badge ok">{review.rating}</span>
              </div>
              <p className="review-area">{review.area}</p>
              <p>{review.text}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
