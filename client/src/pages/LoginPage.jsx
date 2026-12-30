import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiError } from '../utils/formatters';
import AlertMessage from '../components/AlertMessage';

/**
 * Login page supporting both students and organizers.
 * Redirects users back to the protected page they tried to open (or their role home).
 */
export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (apiError) setApiError('');
  };

  const validate = () => {
    const nextErrors = {};
    const trimmedEmail = formData.email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!formData.password) {
      nextErrors.password = 'Please enter your password.';
    }
    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setApiError('');
    try {
      const data = await login({
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });
      showToast(`Welcome back, ${data.user.name}!`, 'success');

      // Prefer returning the user to their original destination when redirected by ProtectedRoute.
      const redirectTo =
        location.state?.from?.pathname ||
        (data.user.role === 'organizer' ? '/organizer/dashboard' : '/');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setApiError(extractApiError(err, 'Unable to log in. Please check your credentials.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-header">
          <div
            className="brand-mark"
            aria-hidden="true"
            style={{ margin: '0 auto 14px', width: 46, height: 46, fontSize: '1.1rem' }}
          >
            EH
          </div>
          <h1>Welcome Back</h1>
          <p>Sign in to manage events or view your EventHub tickets.</p>
        </div>

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <AlertMessage type="error" message={apiError} />

          <div className="form-group">
            <label htmlFor="email" className="form-label">
              College Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              className="form-control"
              placeholder="you@college.edu"
              value={formData.email}
              onChange={handleChange}
            />
            {fieldErrors.email && <span className="form-error">{fieldErrors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-label">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              className="form-control"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
            />
            {fieldErrors.password && <span className="form-error">{fieldErrors.password}</span>}
          </div>

          <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Log in'}
          </button>
        </form>

        <p className="auth-footer">
          New to EventHub? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </div>
  );
}
