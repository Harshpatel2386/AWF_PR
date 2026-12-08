import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';

export default function BookParcelPage() {
  const { token, logout } = useAuth(); const navigate = useNavigate();
  const [hubs, setHubs] = useState([]); const [loadingHubs, setLoadingHubs] = useState(true);
  const [form, setForm] = useState({ originHubId: '', destinationCity: '', weightKg: '1', serviceType: 'standard' });
  const [message, setMessage] = useState(''); const [error, setError] = useState(''); const [saving, setSaving] = useState(false);
  useEffect(() => { apiRequest('/hubs').then(data => { const active = data.hubs.filter(h => h.isOperational); setHubs(active); if (active[0]) setForm(old => ({ ...old, originHubId: active[0]._id })); }).catch(err => setError(err.message)).finally(() => setLoadingHubs(false)); }, []);
  const weight = Number(form.weightKg) || 0;
  const estimate = Math.round((50 + 20 * weight) * (form.serviceType === 'express' ? 1.5 : 1));
  function update(e) { setForm({ ...form, [e.target.name]: e.target.value }); }
  async function submit(e) { e.preventDefault(); setError(''); setMessage(''); setSaving(true);
    try { const data = await apiRequest('/parcels', { method: 'POST', body: JSON.stringify({ ...form, weightKg: weight }) }, token); setMessage(`Parcel booked! Your tracking ID is ${data.parcel.trackingId}`); setForm(old => ({ ...old, destinationCity: '', weightKg: '1', serviceType: 'standard' })); }
    catch (err) { if (err.status === 401) { logout(); navigate('/'); } else setError(err.message); } finally { setSaving(false); }
  }
  return <main className="page-wrap"><div className="page-heading"><div><span className="eyebrow">SEND SOMETHING</span><h1>Book a parcel</h1><p>Tell us where it needs to go. We'll take it from here.</p></div><div className="heading-icon">＋</div></div><div className="booking-grid"><form className="panel booking-form" onSubmit={submit}><h2>Shipment details</h2><p className="muted">Enter the details of your delivery below.</p><label>Origin hub<select name="originHubId" value={form.originHubId} onChange={update} required disabled={loadingHubs}><option value="">{loadingHubs ? 'Loading hubs…' : 'Select an origin hub'}</option>{hubs.map(h => <option key={h._id} value={h._id}>{h.name} · {h.city}</option>)}</select></label><label>Destination city<input name="destinationCity" value={form.destinationCity} onChange={update} required placeholder="e.g. Mumbai"/></label><div className="form-row"><label>Weight (kg)<input type="number" name="weightKg" min="0.1" max="30" step="0.1" value={form.weightKg} onChange={update} required/></label><label>Service type<select name="serviceType" value={form.serviceType} onChange={update}><option value="standard">Standard</option><option value="express">Express</option></select></label></div><div className="estimate-box"><div><span className="eyebrow">ESTIMATED CHARGE</span><strong>₹{estimate}</strong></div><span className="estimate-note">Final price confirmed on booking</span></div>{error && <p className="error-message">{error}</p>}{message && <p className="success-message">{message}</p>}<button className="primary-button full" disabled={saving || !hubs.length}>{saving ? 'Booking…' : 'Confirm booking →'}</button></form><aside className="booking-aside"><div className="aside-art">↗</div><h3>Delivery, without the guesswork.</h3><p>Get a unique tracking ID as soon as your parcel is booked. Follow its progress from your dashboard.</p><div className="aside-rule"></div><div className="aside-feature"><span>✓</span><div><strong>Clear pricing</strong><small>Know your estimated charge upfront.</small></div></div><div className="aside-feature"><span>✓</span><div><strong>Track every step</strong><small>See parcel status updates in one place.</small></div></div></aside></div></main>;
}
