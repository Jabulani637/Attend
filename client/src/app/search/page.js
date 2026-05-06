'use client';
import { useState, useEffect } from 'react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function SearchPage() {
  const { user } = useAuth();
  const [providers, setProviders] = useState([]);
  const [activeProvider, setActiveProvider] = useState(null);
  const [activeServiceId, setActiveServiceId] = useState(null);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [notes, setNotes] = useState('');
  const [referenceImageUrl, setReferenceImageUrl] = useState('');
  const [portfolioItemId, setPortfolioItemId] = useState(null);
  const [bookingMsg, setBookingMsg] = useState('');
  const filters = ['All', 'Barbers', 'Salons'];

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 400); // 400ms debounce
    return () => clearTimeout(handler);
  }, [search]);

  useEffect(() => { loadProviders(); }, [debouncedSearch, filter]);

  const loadProviders = async () => {
    try {
      const params = new URLSearchParams();
      if (debouncedSearch) params.set('search', debouncedSearch);
      if (filter !== 'All') params.set('category', filter);
      const data = await apiFetch(`/providers?${params}`);
      setProviders(data);
      if (data.length > 0 && !activeProvider) {
        setActiveProvider(data[0]);
        if (data[0].services?.length) setActiveServiceId(data[0].services[0].id);
      }
    } catch (err) { console.error(err); }
  };

  const selectProvider = (p) => {
    setActiveProvider(p);
    setActiveServiceId(p.services?.length ? p.services[0].id : null);
    setBookingMsg('');
    setNotes('');
    setReferenceImageUrl('');
    setPortfolioItemId(null);
  };

  const getStatusClass = (status) => {
    if (status === 'Open') return 'badge-open';
    if (status === 'Busy') return 'badge-busy';
    return 'badge-closed';
  };

  const getStatusText = (p) => {
    if (p.rating >= 4.8 && p.status !== 'Busy') return `★ ${p.rating}`;
    return p.status;
  };

  const getStatusBadgeClass = (p) => {
    if (p.rating >= 4.8 && p.status !== 'Busy') return 'badge-ver';
    return getStatusClass(p.status);
  };

  const activeService = activeProvider?.services?.find(s => s.id === activeServiceId) || activeProvider?.services?.[0];
  const servicePrice = activeService ? parseFloat(activeService.price) : 0;

  const handleBook = async () => {
    if (!activeProvider || !activeService) return;
    try {
      await apiFetch('/bookings', {
        method: 'POST',
        body: JSON.stringify({ 
          provider_id: activeProvider.id, 
          service_id: activeService.id, 
          notes,
          reference_image_url: referenceImageUrl,
          portfolio_item_id: portfolioItemId
        })
      });
      setBookingMsg(`Booking confirmed for ${activeService.name} at ${activeProvider.business_name}!`);
      setNotes('');
      setReferenceImageUrl('');
      setPortfolioItemId(null);
    } catch (err) { setBookingMsg(`Error: ${err.message}`); }
  };

  const handleCall = async () => {
    if (!activeProvider) return;
    try {
      await apiFetch('/calls', { method: 'POST', body: JSON.stringify({ receiver_id: activeProvider.user_id }) });
      alert(`Calling ${activeProvider.business_name}...`);
    } catch (err) { alert('Call failed: ' + err.message); }
  };

  const minPrice = activeProvider?.services?.length
    ? `R${Math.min(...activeProvider.services.map(s => parseFloat(s.price)))}`
    : 'N/A';

  return (
    <div className="search-layout">
      <div className="list-panel">
        <div className="lp-header">
          <div className="lp-title">Companies</div>
          <div className="search-box">
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><circle cx="6" cy="6" r="4" stroke="#aaa" strokeWidth="1.3"/><path d="M9 9l2 2" stroke="#aaa" strokeWidth="1.3" strokeLinecap="round"/></svg>
            <input placeholder="Search providers..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>
        <div className="tab-row">
          {filters.map(f => (
            <div key={f} className={`tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f}</div>
          ))}
        </div>
        <div className="provider-list">
          {providers.length === 0 && <div className="empty-state"><p>No providers found</p></div>}
          {providers.map(p => (
            <div key={p.id} className={`p-item ${activeProvider?.id === p.id ? 'selected' : ''}`} onClick={() => selectProvider(p)}>
              <div className="p-avatar" style={{ background: p.color }}>{p.initials}</div>
              <div className="p-info">
                <div className="p-name">{p.business_name}</div>
                <div className="p-sub">{p.location} · {p.category}</div>
              </div>
              <div className={`p-badge ${getStatusBadgeClass(p)}`}>{getStatusText(p)}</div>
            </div>
          ))}
        </div>
      </div>

      {activeProvider && (
        <div className="detail-panel fade-in" key={activeProvider.id}>
          {activeProvider.banner_url && (
            <div style={{ height: 120, width: '100%', background: `url(${activeProvider.banner_url}) center/cover no-repeat`, borderTopLeftRadius: 16, borderTopRightRadius: 16 }} />
          )}
          <div className="dp-header" style={activeProvider.banner_url ? { borderTopLeftRadius: 0, borderTopRightRadius: 0 } : {}}>
            {activeProvider.logo_url ? (
              <img src={activeProvider.logo_url} alt="Logo" className="dp-avatar" style={{ objectFit: 'cover' }} />
            ) : (
              <div className="dp-avatar" style={{ background: activeProvider.color }}>{activeProvider.initials}</div>
            )}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div className="dp-name">{activeProvider.business_name}</div>
                {activeProvider.verified && <div className="ver-badge"><div className="status-dot" /> Verified</div>}
              </div>
              <div className="dp-meta">{activeProvider.category} · {activeProvider.location} · {activeProvider.status === 'Open' ? 'Open now' : activeProvider.status}</div>
              <div className="rating-row" style={{ marginTop: 4 }}>
                <span className="star">{'★'.repeat(Math.round(parseFloat(activeProvider.rating)))}</span>
                <span className="rating-num">{activeProvider.rating} ({activeProvider.review_count} reviews)</span>
              </div>
            </div>
            <div className="dp-actions">
              <button className="btn btn-outline" onClick={handleCall}>
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M6 1v10M1 6h10" stroke="#00022E" strokeWidth="1.5" strokeLinecap="round"/></svg>
                Call
              </button>
              <button className="btn btn-primary" onClick={() => document.querySelector('.booking-card')?.scrollIntoView({ behavior: 'smooth' })}>Book now</button>
            </div>
          </div>

          <div className="dp-body">
            {activeProvider.description && (
              <div style={{ marginBottom: 16, fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                {activeProvider.description}
              </div>
            )}

            <div className="info-strip">
              <div className="info-kv"><div className="info-k">Location</div><div className="info-v">{activeProvider.address || activeProvider.location}</div></div>
              <div className="info-div" />
              <div className="info-kv"><div className="info-k">From</div><div className="info-v">{minPrice}</div></div>
              <div className="info-div" />
              <div className="info-kv"><div className="info-k">Avg wait</div><div className="info-v">{activeProvider.avg_wait}</div></div>
              <div className="info-div" />
              <div className="info-kv"><div className="info-k">Rating</div><div className="info-v">★ {activeProvider.rating}</div></div>
            </div>

            <div className="card" style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--navy)', letterSpacing: '.05em', textTransform: 'uppercase', marginBottom: 8 }}>Operating Hours</div>
              <div style={{ display: 'flex', gap: 16, fontSize: 13, color: 'var(--text)' }}>
                <div><strong>Weekdays:</strong> {(activeProvider.weekday_open || '09:00:00').slice(0,5)} - {(activeProvider.weekday_close || '17:00:00').slice(0,5)}</div>
                <div><strong>Weekends:</strong> {(activeProvider.weekend_open || '10:00:00').slice(0,5)} - {(activeProvider.weekend_close || '15:00:00').slice(0,5)}</div>
              </div>
            </div>

            {activeProvider.portfolio?.length > 0 && (
              <div className="card" style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--navy)', letterSpacing: '.05em', textTransform: 'uppercase', marginBottom: 12 }}>Portfolio</div>
                <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 8 }}>
                  {activeProvider.portfolio.map(item => {
                    const linkedService = activeProvider.services?.find(s => s.id === item.service_id);
                    return (
                    <div key={item.id} style={{ minWidth: 120, cursor: 'pointer', border: portfolioItemId === item.id ? '2px solid var(--primary)' : '2px solid transparent', borderRadius: 8, overflow: 'hidden', display: 'flex', flexDirection: 'column' }} onClick={() => {
                      setPortfolioItemId(item.id);
                      setReferenceImageUrl(item.media_url);
                      if (item.service_id) setActiveServiceId(item.service_id);
                      document.querySelector('.booking-card')?.scrollIntoView({ behavior: 'smooth' });
                    }}>
                      {item.media_type === 'video' ? (
                        <video src={item.media_url} style={{ width: '100%', height: 100, objectFit: 'cover' }} muted />
                      ) : (
                        <img src={item.media_url} alt={item.description || 'Portfolio item'} style={{ width: '100%', height: 100, objectFit: 'cover', display: 'block' }} />
                      )}
                      {linkedService && (
                        <div style={{ padding: '6px 8px', background: '#f8f9fa', flex: 1 }}>
                          <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{linkedService.name}</div>
                          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--primary)', marginTop: 2 }}>R{parseFloat(linkedService.price)}</div>
                        </div>
                      )}
                    </div>
                  )})}
                </div>
              </div>
            )}

            <div className="card booking-card">
              <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--navy)', letterSpacing: '.05em', textTransform: 'uppercase' }}>New booking</div>

              {bookingMsg && <div className={`alert ${bookingMsg.startsWith('Error') ? 'alert-error' : 'alert-success'}`}>{bookingMsg}</div>}

              <div className="bc-row">
                <div className="bc-user-av">{user?.initials || 'U'}</div>
                <div style={{ flex: 1 }}>
                  <div className="bc-label">Describe your booking</div>
                  <textarea className="form-textarea" placeholder="e.g. Fade + line-up, Saturday morning..." value={notes} onChange={e => setNotes(e.target.value)} />
                </div>
              </div>

              <div className="bc-row" style={{ marginTop: 12 }}>
                <div style={{ flex: 1 }}>
                  <div className="bc-label">Reference Image URL (optional)</div>
                  <input className="form-input" placeholder="Paste an image URL..." value={referenceImageUrl} onChange={e => { setReferenceImageUrl(e.target.value); setPortfolioItemId(null); }} />
                </div>
                {referenceImageUrl && (
                  <div style={{ width: 60, height: 60, borderRadius: 8, overflow: 'hidden', marginLeft: 12 }}>
                    <img src={referenceImageUrl} alt="Reference" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => e.target.style.display = 'none'} />
                  </div>
                )}
              </div>

              <div>
                <div className="bc-label" style={{ marginBottom: 8 }}>Select service</div>
                <div className="services-row">
                  {activeProvider.services?.map(svc => (
                    <div key={svc.id} className={`svc-chip ${svc.id === activeServiceId ? 'sel' : ''}`} onClick={() => setActiveServiceId(svc.id)}>
                      <div className="svc-name">{svc.name}</div>
                      <div className="svc-price">R{parseFloat(svc.price)}</div>
                    </div>
                  ))}
                </div>
              </div>

              <button className="btn btn-primary btn-lg" onClick={handleBook}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="6" stroke="#fff" strokeWidth="1.3"/><path d="M4.5 7l2 2 3-3" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
                Confirm booking · R{servicePrice}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
