import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api';

export default function LoginPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState(''); const [loading, setLoading] = useState(false);
  const { login, token } = useAuth(); const navigate = useNavigate();
  useEffect(() => { if (token) navigate('/my-parcels', { replace: true }); }, [token, navigate]);
  function update(e) { setForm({ ...form, [e.target.name]: e.target.value }); }
  async function submit(e) {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      if (mode === 'register') await apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(form) });
      const data = await apiRequest('/auth/login', { method: 'POST', body: JSON.stringify({ email: form.email, password: form.password }) });
      login(data); navigate(data.customer.role === 'agent' ? '/agent' : '/my-parcels');
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  }
  return <main className="login-layout"><section className="login-copy"><div className="hero-kicker">COURIER SERVICE, REIMAGINED</div><h1>Your parcel.<br/><span>Every step.</span><br/>In your hands.</h1><p>Book in moments, follow every movement, and know exactly when your delivery arrives.</p><div className="hero-stats"><div><strong>01</strong><span>Book easily</span></div><div><strong>02</strong><span>Track live status</span></div><div><strong>03</strong><span>Deliver with care</span></div></div></section>
    <section className="auth-card"><div className="auth-icon">✦</div><h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2><p className="muted">{mode === 'login' ? 'Sign in to manage your deliveries.' : 'Start sending parcels with SwiftParcel.'}</p><form onSubmit={submit}>{mode === 'register' && <><label>Full name<input name="name" value={form.name} onChange={update} required placeholder="Your name"/></label><label>Phone<input name="phone" value={form.phone} onChange={update} placeholder="Phone number"/></label></>}<label>Email address<input type="email" name="email" value={form.email} onChange={update} required placeholder="you@example.com"/></label><label>Password<input type="password" name="password" value={form.password} onChange={update} required minLength="6" placeholder="At least 6 characters"/></label>{error && <p className="error-message">{error}</p>}<button className="primary-button full" disabled={loading}>{loading ? 'Please wait…' : mode === 'login' ? 'Sign in →' : 'Create account →'}</button></form><p className="switch-auth">{mode === 'login' ? "New to SwiftParcel?" : 'Already registered?'} <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>{mode === 'login' ? 'Create an account' : 'Sign in'}</button></p><p className="agent-hint">Agent demo: agent@swiftparcel.test / Agent@123</p></section></main>;
}
