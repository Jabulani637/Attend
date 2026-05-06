'use client';
import { useState } from 'react';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
  const [role, setRole] = useState('client');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [category, setCategory] = useState('Barber');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const formData = { name, email, password, role, phone, location };
      if (role === 'provider') {
        formData.business_name = businessName;
        formData.category = category;
      }
      await register(formData);
      router.push('/search');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card fade-in" style={{ maxWidth: 460 }}>
        <div className="auth-logo">
          <div className="logo-mark">A</div>
          <span className="auth-logo-text">LocalServe</span>
        </div>
        <h1 className="auth-title">Create your account</h1>
        <p className="auth-subtitle">Join LocalServe as a client or service provider</p>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="role-toggle">
          <div className={`role-option ${role === 'client' ? 'active' : ''}`} onClick={() => setRole('client')}>I&apos;m a Client</div>
          <div className={`role-option ${role === 'provider' ? 'active' : ''}`} onClick={() => setRole('provider')}>I&apos;m a Provider</div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-input" value={name} onChange={e => setName(e.target.value)} placeholder="Your full name" required />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Min 6 characters" required minLength={6} />
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Phone</label>
              <input className="form-input" value={phone} onChange={e => setPhone(e.target.value)} placeholder="0831234567" />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Location</label>
              <input className="form-input" value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g. Cape Town" />
            </div>
          </div>

          {role === 'provider' && (
            <>
              <div className="form-group">
                <label className="form-label">Business Name</label>
                <input className="form-input" value={businessName} onChange={e => setBusinessName(e.target.value)} placeholder="e.g. Keenan's Cuts" required />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-select" value={category} onChange={e => setCategory(e.target.value)}>
                  <option>Barber</option>
                  <option>Salon</option>
                  <option>Nails</option>
                  <option>Other</option>
                </select>
              </div>
            </>
          )}

          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link href="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
