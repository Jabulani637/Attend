'use client';
import { useState, useEffect } from 'react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import Modal from '@/components/Modal';
import { useRouter } from 'next/navigation';

export default function ProviderPortfolioPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [portfolio, setPortfolio] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  
  const [mediaUrl, setMediaUrl] = useState('');
  const [description, setDescription] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (user && user.role !== 'provider') {
      router.push('/search');
      return;
    }
    loadData();
  }, [user]);

  const loadData = async () => {
    try {
      if (!user?.provider) return;
      const [pfData, svcData] = await Promise.all([
        apiFetch(`/portfolio`),
        apiFetch(`/services?provider_id=${user.provider.id}`)
      ]);
      setPortfolio(pfData);
      setServices(svcData);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const openAdd = () => {
    setEditingItem(null);
    setMediaUrl('');
    setDescription('');
    setServiceId(services.length > 0 ? String(services[0].id) : '');
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setMediaUrl(item.media_url);
    setDescription(item.description || '');
    setServiceId(item.service_id ? String(item.service_id) : (services.length > 0 ? String(services[0].id) : ''));
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!mediaUrl) {
      setMsg('Error: Media URL is required');
      return;
    }
    try {
      const body = { 
        media_url: mediaUrl, 
        description, 
        service_id: serviceId ? parseInt(serviceId) : null,
        media_type: 'image'
      };

      if (editingItem) {
        await apiFetch(`/portfolio/${editingItem.id}`, {
          method: 'PUT', body: JSON.stringify(body)
        });
        setMsg('Portfolio item updated!');
      } else {
        await apiFetch('/portfolio', {
          method: 'POST', body: JSON.stringify(body)
        });
        setMsg('Portfolio item added!');
      }
      setShowModal(false);
      loadData();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) { setMsg('Error: ' + err.message); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this portfolio item?')) return;
    try {
      await apiFetch(`/portfolio/${id}`, { method: 'DELETE' });
      loadData();
      setMsg('Portfolio item deleted');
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
      setMediaUrl(res.url);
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
          <h1 className="page-title">My Portfolio</h1>
          <p className="page-subtitle">Upload pictures and link them to your services</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Picture</button>
      </div>

      {msg && <div className={`alert ${msg.startsWith('Error') ? 'alert-error' : 'alert-success'}`}>{msg}</div>}

      <div className="card">
        {portfolio.length === 0 ? (
          <div className="empty-state"><p>No portfolio items yet. Add your first picture!</p></div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
            {portfolio.map(item => {
              const svc = services.find(s => s.id === item.service_id);
              return (
                <div key={item.id} style={{ border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                  <img src={item.media_url} alt="Portfolio" style={{ width: '100%', height: 160, objectFit: 'cover', display: 'block' }} onError={(e) => e.target.src = 'https://via.placeholder.com/200?text=Invalid+URL'} />
                  <div style={{ padding: 12, flex: 1, display: 'flex', flexDirection: 'column' }}>
                    {svc ? (
                      <div style={{ marginBottom: 8 }}>
                        <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--navy)' }}>{svc.name}</div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--primary)' }}>R{parseFloat(svc.price)}</div>
                      </div>
                    ) : (
                      <div style={{ marginBottom: 8, fontSize: 12, color: 'var(--text-muted)' }}>Unlinked</div>
                    )}
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12, flex: 1 }}>{item.description}</div>
                    
                    <div style={{ display: 'flex', gap: 6, marginTop: 'auto' }}>
                      <button className="btn btn-outline" style={{ padding: '4px 10px', fontSize: 11, flex: 1 }} onClick={() => openEdit(item)}>Edit</button>
                      <button className="btn btn-danger" style={{ padding: '4px 10px', fontSize: 11, flex: 1 }} onClick={() => handleDelete(item.id)}>Delete</button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {showModal && (
        <Modal title={editingItem ? 'Edit Picture' : 'Add Picture'} onClose={() => setShowModal(false)}>
          <div className="form-group">
            <label className="form-label">Upload Image</label>
            <input className="form-input" type="file" accept="image/*" onChange={handleImageUpload} />
            {mediaUrl && (
              <div style={{ marginTop: 8, width: '100%', height: 120, borderRadius: 8, overflow: 'hidden', background: '#f5f5f5' }}>
                <img src={mediaUrl} style={{ width: '100%', height: '100%', objectFit: 'contain' }} onError={(e) => e.target.style.display='none'} />
              </div>
            )}
          </div>
          <div className="form-group">
            <label className="form-label">Link to Service (Pricing)</label>
            <select className="form-select" value={serviceId} onChange={e => setServiceId(e.target.value)}>
              <option value="">-- No Service --</option>
              {services.map(s => (
                <option key={s.id} value={s.id}>{s.name} - R{parseFloat(s.price)}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Description (Optional)</label>
            <textarea className="form-textarea" value={description} onChange={e => setDescription(e.target.value)} placeholder="e.g. Fade by John" rows={2} />
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave}>{editingItem ? 'Update' : 'Upload'}</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
