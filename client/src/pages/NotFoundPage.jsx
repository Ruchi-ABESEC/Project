import { Link } from 'react-router-dom';

/**
 * Fallback page displayed for unknown URLs inside the React SPA.
 */
export default function NotFoundPage() {
  return (
    <div className="not-found-page">
      <div className="not-found-code">404</div>
      <h1>Page not found</h1>
      <p className="muted-text" style={{ maxWidth: 420 }}>
        The event or page you are looking for doesn&apos;t exist or may have been moved.
      </p>
      <Link to="/" className="btn btn-primary btn-lg" style={{ marginTop: 8 }}>
        Back to Explore Events
      </Link>
    </div>
  );
}
