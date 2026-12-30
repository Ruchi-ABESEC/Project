/**
 * Inline alert banner for surfacing validation errors, API errors, or status notes.
 */
export default function AlertMessage({ type = 'error', message, onClose }) {
  if (!message) return null;

  return (
    <div className={`alert alert-${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <span>{message}</span>
      {onClose && (
        <button
          type="button"
          className="btn-ghost"
          aria-label="Dismiss message"
          onClick={onClose}
          style={{ padding: '0 4px', lineHeight: 1 }}
        >
          ×
        </button>
      )}
    </div>
  );
}
