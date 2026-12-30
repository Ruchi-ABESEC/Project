/**
 * Reusable loading indicator used across pages, modals, and async panels.
 */
export default function Loader({ message = 'Loading...', inline = false, small = false }) {
  return (
    <div className={`loader-wrap ${inline ? 'inline' : ''}`} role="status" aria-live="polite">
      <div className={`spinner ${small ? 'sm' : ''}`} aria-hidden="true" />
      {message && <span>{message}</span>}
    </div>
  );
}
