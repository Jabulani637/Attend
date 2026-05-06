'use client';
import { useState, useEffect } from 'react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import Link from 'next/link';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [category, setCategory] = useState('');
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [weekdayOpen, setWeekdayOpen] = useState('09:00');
  const [weekdayClose, setWeekdayClose] = useState('17:00');
  const [weekendOpen, setWeekendOpen] = useState('10:00');
  const [weekendClose, setWeekendClose] = useState('15:00');
  const [msg, setMsg] = useState('');
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
      setLocation(user.location || '');
      if (user.provider) {
        setBusinessName(user.provider.business_name || '');
        setCategory(user.provider.category || '');
        setAddress(user.provider.address || '');
        setDescription(user.provider.description || '');
        setLogoUrl(user.provider.logo_url || '');
        setBannerUrl(user.provider.banner_url || '');
        setWeekdayOpen((user.provider.weekday_open || '09:00').slice(0, 5));
        setWeekdayClose((user.provider.weekday_close || '17:00').slice(0, 5));
        setWeekendOpen((user.provider.weekend_open || '10:00').slice(0, 5));
        setWeekendClose((user.provider.weekend_close || '15:00').slice(0, 5));
      }
    }
    apiFetch('/bookings').then(setBookings).catch(() => {});
  }, [user]);

  const handleSave = async () => {
    try {
      const body = { name, phone, location };
      if (user?.role === 'provider') {
        body.business_name = businessName;
        body.category = category;
        body.address = address;
        body.description = description;
        body.logo_url = logoUrl;
        body.banner_url = bannerUrl;
        body.weekday_open = weekdayOpen;
        body.weekday_close = weekdayClose;
        body.weekend_open = weekendOpen;
        body.weekend_close = weekendClose;
      }
      await apiFetch('/users/me', { method: 'PUT', body: JSON.stringify(body) });
      await refreshUser();
      setMsg('Profile updated!');
      setEditing(false);
      setTimeout(() => setMsg(''), 3000);
    } catch (err) { setMsg('Error: ' + err.message); }
  };

  const handleImageUpload = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      setMsg(`Uploading ${type}...`);
      const formData = new FormData();
      formData.append('image', file);
      const res = await apiFetch('/upload', { method: 'POST', body: formData });
      if (type === 'logo') setLogoUrl(res.url);
      else if (type === 'banner') setBannerUrl(res.url);
      setMsg(`${type} uploaded successfully`);
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      setMsg(`Error uploading ${type}: ` + err.message);
    }
  };

  const handleUpdateBooking = async (id, status) => {
    try {
      await apiFetch(`/bookings/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status })
      });
      setBookings(bookings.map(b => b.id === id ? { ...b, status } : b));
      setMsg(`Booking ${status}`);
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      setMsg('Error updating booking: ' + err.message);
      setTimeout(() => setMsg(''), 3000);
    }
  };

  if (!user) return null;
  const formatDate = (d) => new Date(d).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1 className="page-title">Profile</h1>
        <p className="page-subtitle">Manage your account information</p>
      </div>

      {msg && <div className={`alert ${msg.startsWith('Error') ? 'alert-error' : 'alert-success'}`}>{msg}</div>}

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="profile-header">
          <div className="profile-avatar" style={{ background: user.color }}>{user.initials}</div>
          <div>
            <div className="profile-name">{user.name}</div>
            <div className="profile-role">{user.role}{user.provider ? ` · ${user.provider.business_name}` : ''}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{user.email}</div>
          </div>
          <div style={{ marginLeft: 'auto' }}>
            {!editing ? (
              <button className="btn btn-outline" onClick={() => setEditing(true)}>Edit profile</button>
            ) : (
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-primary" onClick={handleSave}>Save</button>
                <button className="btn btn-outline" onClick={() => setEditing(false)}>Cancel</button>
              </div>
            )}
          </div>
        </div>

        {editing ? (
          <div style={{ marginTop: 16 }}>
            <div className="form-group"><label className="form-label">Name</label><input className="form-input" value={name} onChange={e => setName(e.target.value)} /></div>
            <div style={{ display: 'flex', gap: 12 }}>
              <div className="form-group" style={{ flex: 1 }}><label className="form-label">Phone</label><input className="form-input" value={phone} onChange={e => setPhone(e.target.value)} /></div>
              <div className="form-group" style={{ flex: 1 }}><label className="form-label">Location</label><input className="form-input" value={location} onChange={e => setLocation(e.target.value)} /></div>
            </div>
            {user.role === 'provider' && (
              <>
                <div style={{ display: 'flex', gap: 12 }}>
                  <div className="form-group" style={{ flex: 1 }}><label className="form-label">Business Name</label><input className="form-input" value={businessName} onChange={e => setBusinessName(e.target.value)} /></div>
                  <div className="form-group" style={{ flex: 1 }}><label className="form-label">Category</label>
                    <select className="form-select" value={category} onChange={e => setCategory(e.target.value)}>
                      <option>Barber</option><option>Salon</option><option>Nails</option><option>Other</option>
                    </select>
                  </div>
                </div>
                <div className="form-group"><label className="form-label">Address</label><input className="form-input" value={address} onChange={e => setAddress(e.target.value)} placeholder="Full store address" /></div>
                <div className="form-group"><label className="form-label">Store Description</label><textarea className="form-textarea" value={description} onChange={e => setDescription(e.target.value)} placeholder="Tell clients about your store..." rows={3} /></div>
                <div style={{ display: 'flex', gap: 12 }}>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Upload Logo</label>
                    <input className="form-input" type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'logo')} />
                    {logoUrl && <img src={logoUrl} style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: '50%', marginTop: 8 }} />}
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Upload Banner</label>
                    <input className="form-input" type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'banner')} />
                    {bannerUrl && <img src={bannerUrl} style={{ width: '100%', height: 60, objectFit: 'cover', borderRadius: 8, marginTop: 8 }} />}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                  <div style={{ flex: 1 }}>
                    <label className="form-label">Weekday Hours</label>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <input className="form-input" type="time" value={weekdayOpen} onChange={e => setWeekdayOpen(e.target.value)} />
                      <span>to</span>
                      <input className="form-input" type="time" value={weekdayClose} onChange={e => setWeekdayClose(e.target.value)} />
                    </div>
                  </div>
                  <div style={{ flex: 1 }}>
                    <label className="form-label">Weekend Hours</label>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <input className="form-input" type="time" value={weekendOpen} onChange={e => setWeekendOpen(e.target.value)} />
                      <span>to</span>
                      <input className="form-input" type="time" value={weekendClose} onChange={e => setWeekendClose(e.target.value)} />
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="info-strip" style={{ marginTop: 16 }}>
            <div className="info-kv"><div className="info-k">Phone</div><div className="info-v">{user.phone || 'Not set'}</div></div>
            <div className="info-div" />
            <div className="info-kv"><div className="info-k">Location</div><div className="info-v">{user.location || 'Not set'}</div></div>
            <div className="info-div" />
            <div className="info-kv"><div className="info-k">Joined</div><div className="info-v">{formatDate(user.created_at)}</div></div>
            <div className="info-div" />
            <div className="info-kv"><div className="info-k">Bookings</div><div className="info-v">{user.bookingCount || 0}</div></div>
          </div>
        )}
      </div>

      {user.role === 'provider' && (
        <>
          <div className="card" style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--navy)', letterSpacing: '.05em', textTransform: 'uppercase' }}>My Services</div>
              <Link href="/provider/services" className="btn btn-outline" style={{ textDecoration: 'none', padding: '4px 12px', fontSize: 11 }}>Manage →</Link>
            </div>
            {user.provider && (
              <div className="info-strip">
                <div className="info-kv"><div className="info-k">Status</div><div className="info-v">{user.provider.status}</div></div>
                <div className="info-div" />
                <div className="info-kv"><div className="info-k">Rating</div><div className="info-v">★ {user.provider.rating}</div></div>
                <div className="info-div" />
                <div className="info-kv"><div className="info-k">Reviews</div><div className="info-v">{user.provider.review_count}</div></div>
              </div>
            )}
          </div>
          
          <div className="card" style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--navy)', letterSpacing: '.05em', textTransform: 'uppercase' }}>My Portfolio</div>
              <Link href="/provider/portfolio" className="btn btn-outline" style={{ textDecoration: 'none', padding: '4px 12px', fontSize: 11 }}>Manage →</Link>
            </div>
          </div>
        </>
      )}

      <div className="card">
        <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--navy)', letterSpacing: '.05em', textTransform: 'uppercase', marginBottom: 12 }}>Recent Bookings</div>
        {bookings.length === 0 ? (
          <div className="empty-state"><p>No bookings yet</p></div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>{user.role === 'provider' ? 'Client' : 'Provider'}</th>
                <th>Service</th>
                <th>Status</th>
                <th>Date</th>
                {user.role === 'provider' && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {bookings.map(b => (
                <tr key={b.id}>
                  <td>
                    <div style={{ fontWeight: 500 }}>{user.role === 'provider' ? b.client_name : b.provider_name}</div>
                    {b.reference_image_url && (
                      <div style={{ fontSize: 11, marginTop: 4 }}>
                        <a href={b.reference_image_url} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)' }}>View Reference</a>
                      </div>
                    )}
                  </td>
                  <td>
                    <div>{b.service_name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{b.notes}</div>
                  </td>
                  <td><span className={`status-badge status-${b.status}`}>{b.status}</span></td>
                  <td>{formatDate(b.created_at)}</td>
                  {user.role === 'provider' && (
                    <td>
                      {b.status === 'pending' && (
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button className="btn btn-primary" style={{ padding: '4px 8px', fontSize: 11 }} onClick={() => handleUpdateBooking(b.id, 'confirmed')}>Approve</button>
                          <button className="btn btn-outline" style={{ padding: '4px 8px', fontSize: 11 }} onClick={() => handleUpdateBooking(b.id, 'cancelled')}>Decline</button>
                        </div>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
