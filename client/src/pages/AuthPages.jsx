import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    try { const user = await login(Object.fromEntries(new FormData(event.currentTarget))); navigate(user.role === 'admin' ? '/admin' : '/'); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <AuthFrame title="Welcome back"><form className="form" onSubmit={submit}>{error && <div className="notice">{error}</div>}<label>Email address<input name="email" type="email" autoComplete="email" required /></label><label>Password<PasswordField name="password" autoComplete="current-password" /></label><button className="button button-dark button-block" disabled={busy}>{busy ? 'Signing in…' : 'Sign In'}</button><p className="muted">New to SoleStride? <Link to="/register"><strong>Join us</strong></Link></p></form></AuthFrame>;
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    const values = Object.fromEntries(new FormData(event.currentTarget));
    try { await register(values); navigate('/'); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <AuthFrame title="Create your account"><form className="form" onSubmit={submit}>{error && <div className="notice">{error}</div>}<label>Name<input name="name" autoComplete="name" required /></label><label>Email address<input name="email" type="email" autoComplete="email" required /></label><label>Password<PasswordField name="password" minLength={8} autoComplete="new-password" /></label><button className="button button-dark button-block" disabled={busy}>{busy ? 'Creating account…' : 'Join SoleStride'}</button><p className="muted">Already a member? <Link to="/login"><strong>Sign in</strong></Link></p></form></AuthFrame>;
}

function PasswordField({ name, autoComplete, minLength }) {
  const [visible, setVisible] = useState(false);
  const [hasValue, setHasValue] = useState(false);

  return <div className="password-field">
    <input
      name={name}
      type={visible ? 'text' : 'password'}
      minLength={minLength}
      autoComplete={autoComplete}
      required
      onChange={(event) => {
        const hasPassword = event.target.value.length > 0;
        setHasValue(hasPassword);
        if (!hasPassword) setVisible(false);
      }}
    />
    {hasValue && <button
      className="password-toggle"
      type="button"
      aria-label={visible ? 'Hide password' : 'Show password'}
      aria-pressed={visible}
      onClick={() => setVisible(!visible)}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {visible
          ? <><path d="M3 3l18 18" /><path d="M10.6 10.6a2 2 0 002.8 2.8" /><path d="M9.9 5.2A10.7 10.7 0 0112 5c6.4 0 10 7 10 7a14.8 14.8 0 01-3.1 3.8M6.2 6.2C3.5 8.1 2 12 2 12s3.6 7 10 7a10.7 10.7 0 004.1-.8" /></>
          : <><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>}
      </svg>
    </button>}
  </div>;
}

function AuthFrame({ title, children }) {
  return <main className="auth-wrap"><section className="auth-card"><Link className="brand" to="/">SOLESTRIDE</Link><h1>{title}</h1>{children}</section></main>;
}
