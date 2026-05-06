'use client';
import { useState } from 'react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const [notifications, setNotifications] = useState({ bookings: true, payments: true, calls: false, promo: false });

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwMsg('');
    try {
      const data = await apiFetch('/users/me/password', {
        method: 'PUT',
        body: JSON.stringify({ currentPassword: currentPw, newPassword: newPw })
      });
      setPwMsg(data.message);
      setCurrentPw(''); setNewPw('');
    } catch (err) { setPwMsg('Error: ' + err.message); }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete your account? This cannot be undone.')) return;
    try {
      await apiFetch('/users/me', { method: 'DELETE' });
      logout();
    } catch (err) { alert('Error: ' + err.message); }
  };

  const toggleNotif = (key) => {
    setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Manage your account preferences</p>
      </div>

      <div className="card settings-section">
        <div className="settings-section-title">Change Password</div>
        {pwMsg && <div className={`alert ${pwMsg.startsWith('Error') ? 'alert-error' : 'alert-success'}`}>{pwMsg}</div>}
        <form onSubmit={handleChangePassword}>
          <div className="form-group">
            <label className="form-label">Current Password</label>
            <input className="form-input" type="password" value={currentPw} onChange={e => setCurrentPw(e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">New Password</label>
            <input className="form-input" type="password" value={newPw} onChange={e => setNewPw(e.target.value)} required minLength={6} />
          </div>
          <button type="submit" className="btn btn-primary">Update Password</button>
        </form>
      </div>

      <div className="card settings-section">
        <div className="settings-section-title">Notifications</div>
        {Object.entries({ bookings: 'Booking updates', payments: 'Payment alerts', calls: 'Missed call alerts', promo: 'Promotional offers' }).map(([key, label]) => (
          <div key={key} className="toggle-row">
            <span className="toggle-label">{label}</span>
            <div className={`toggle ${notifications[key] ? 'on' : ''}`} onClick={() => toggleNotif(key)} />
          </div>
        ))}
      </div>

      <div className="card settings-section">
        <div className="settings-section-title">Account</div>
        <div className="info-strip" style={{ marginBottom: 16 }}>
          <div className="info-kv"><div className="info-k">Email</div><div className="info-v">{user?.email}</div></div>
          <div className="info-div" />
          <div className="info-kv"><div className="info-k">Role</div><div className="info-v" style={{ textTransform: 'capitalize' }}>{user?.role}</div></div>
        </div>
        <button className="btn btn-outline" onClick={logout}>Sign out</button>
      </div>

      <div className="danger-zone">
        <h3>Danger Zone</h3>
        <p>Permanently delete your account and all associated data. This action cannot be undone.</p>
        <button className="btn btn-danger" onClick={handleDelete}>Delete my account</button>
      </div>
    </div>
  );
}
