'use client';
import { useState, useEffect } from 'react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import Modal from '@/components/Modal';
import { useRouter } from 'next/navigation';

export default function ProviderServicesPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [svcName, setSvcName] = useState('');
  const [svcPrice, setSvcPrice] = useState('');
  const [svcImageUrl, setSvcImageUrl] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (user && user.role !== 'provider') {
      router.push('/search');
      return;
    }
    loadServices();
  }, [user]);

  const loadServices = async () => {
    try {
      if (!user?.provider) return;
      const data = await apiFetch(`/services?provider_id=${user.provider.id}`);
      setServices(data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const openAdd = () => {
    setEditingService(null);
    setSvcName(''); setSvcPrice(''); setSvcImageUrl('');
    setShowModal(true);
  };

  const openEdit = (svc) => {
    setEditingService(svc);
    setSvcName(svc.name);
    setSvcPrice(String(parseFloat(svc.price)));
    setSvcImageUrl(svc.image_url || '');
    setShowModal(true);
  };

  const handleSave = async () => {
    try {
      if (editingService) {
        await apiFetch(`/services/${editingService.id}`, {
          method: 'PUT', body: JSON.stringify({ name: svcName, price: parseFloat(svcPrice), image_url: svcImageUrl })
        });
        setMsg('Service updated!');
      } else {
        await apiFetch('/services', {
          method: 'POST', body: JSON.stringify({ name: svcName, price: parseFloat(svcPrice), image_url: svcImageUrl })
        });
        setMsg('Service created!');
      }
      setShowModal(false);
      loadServices();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) { setMsg('Error: ' + err.message); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this service?')) return;
    try {
      await apiFetch(`/services/${id}`, { method: 'DELETE' });
      loadServices();
      setMsg('Service deleted');
      setTimeout(() => setMsg(''), 3000);
    } catch (err) { setMsg('Error: ' + err.message); }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      setMsg('Uploading image...');
      const formData = new FormData();
      formData.append('image', file);
      const res = await apiFetch('/upload', { method: 'POST', body: formData });
      setSvcImageUrl(res.url);
      setMsg('Image uploaded successfully');
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      setMsg('Error uploading image: ' + err.message);
    }
  };

  if (loading) return <div className="empty-state"><p>Loading...</p></div>;

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div className="page-header" style={{ marginBottom: 0 }}>
          <h1 className="page-title">My Services</h1>
          <p className="page-subtitle">Create, edit, and delete your services</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Service</button>
      </div>

      {msg && <div className={`alert ${msg.startsWith('Error') ? 'alert-error' : 'alert-success'}`}>{msg}</div>}

      <div className="card">
        {services.length === 0 ? (
          <div className="empty-state"><p>No services yet. Add your first service!</p></div>
        ) : (
          <table className="data-table">
            <thead><tr><th>Service Name</th><th>Price</th><th>Actions</th></tr></thead>
            <tbody>
              {services.map(svc => (
                <tr key={svc.id}>
                  <td style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    {svc.image_url ? (
                      <img src={svc.image_url} alt="Service" style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 6 }} onError={(e) => e.target.style.display='none'} />
                    ) : (
                      <div style={{ width: 40, height: 40, background: '#f0f0f0', borderRadius: 6 }} />
                    )}
                    <span style={{ fontWeight: 500 }}>{svc.name}</span>
                  </td>
                  <td style={{ fontFamily: 'var(--font-heading)', fontWeight: 500, color: 'var(--navy)' }}>R{parseFloat(svc.price)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-outline" style={{ padding: '3px 10px', fontSize: 11 }} onClick={() => openEdit(svc)}>Edit</button>
                      <button className="btn btn-danger" style={{ padding: '3px 10px', fontSize: 11 }} onClick={() => handleDelete(svc.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <Modal title={editingService ? 'Edit Service' : 'Add Service'} onClose={() => setShowModal(false)}>
          <div className="form-group">
            <label className="form-label">Service Name</label>
            <input className="form-input" value={svcName} onChange={e => setSvcName(e.target.value)} placeholder="e.g. Fade + line-up" />
          </div>
          <div className="form-group">
            <label className="form-label">Price (ZAR)</label>
            <input className="form-input" type="number" value={svcPrice} onChange={e => setSvcPrice(e.target.value)} placeholder="e.g. 150" />
          </div>
          <div className="form-group">
            <label className="form-label">Service Image (Optional)</label>
            <input className="form-input" type="file" accept="image/*" onChange={handleImageUpload} />
            {svcImageUrl && (
              <div style={{ marginTop: 8, height: 100, borderRadius: 8, overflow: 'hidden', background: '#f5f5f5' }}>
                <img src={svcImageUrl} style={{ width: '100%', height: '100%', objectFit: 'contain' }} onError={(e) => e.target.style.display='none'} />
              </div>
            )}
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave}>{editingService ? 'Update' : 'Create'}</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
