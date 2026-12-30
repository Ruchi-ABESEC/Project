import { Link } from 'react-router-dom';

/**
 * Simple persistent application footer with quick links.
 */
export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <strong>EventHub</strong> — College Event Management &amp; RSVP Platform · © {year}
        </div>
        <div className="footer-links">
          <Link to="/">Events</Link>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </div>
      </div>
    </footer>
  );
}
