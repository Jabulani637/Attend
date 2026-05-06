'use client';
import { useState, useEffect } from 'react';
import { apiFetch } from '@/lib/api';

export default function PaymentsPage() {
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('success')) setMsg('Payment successful!');
      if (params.get('canceled')) setMsg('Payment canceled.');
      
      // Clean up URL
      if (params.get('success') || params.get('canceled')) {
        window.history.replaceState({}, '', '/payments');
      }
    }

    Promise.all([
      apiFetch('/bookings').catch(() => []),
      apiFetch('/payments').catch(() => [])
    ]).then(([b, p]) => {
      setBookings(b);
      setPayments(p);
      setLoading(false);
    });
  }, []);

  const handlePay = async (booking) => {
    try {
      const { url } = await apiFetch('/payments/create-checkout-session', {
        method: 'POST',
        body: JSON.stringify({ 
          booking_id: booking.id, 
          amount: parseFloat(booking.price),
          service_name: booking.service_name 
        })
      });
      if (url) {
        window.location.href = url;
      }
    } catch (err) { 
      setMsg('Payment failed: ' + err.message); 
    }
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' });

  if (loading) return <div className="empty-state"><p>Loading...</p></div>;

  const unpaid = bookings.filter(b => b.status === 'pending');

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1 className="page-title">Payments</h1>
        <p className="page-subtitle">Manage your bookings and payment history</p>
      </div>

      {msg && <div className={`alert ${msg.includes('failed') || msg.includes('canceled') ? 'alert-error' : 'alert-success'}`}>{msg}</div>}

      {unpaid.length > 0 && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--navy)', letterSpacing: '.05em', textTransform: 'uppercase', marginBottom: 12 }}>Pending Bookings</div>
          <table className="data-table">
            <thead><tr><th>Provider</th><th>Service</th><th>Amount</th><th>Date</th><th>Action</th></tr></thead>
            <tbody>
              {unpaid.map(b => (
                <tr key={b.id}>
                  <td>{b.provider_name}</td>
                  <td>{b.service_name}</td>
                  <td style={{ fontWeight: 500, color: 'var(--navy)' }}>R{parseFloat(b.price)}</td>
                  <td>{formatDate(b.created_at)}</td>
                  <td><button className="btn btn-primary" style={{ padding: '4px 12px', fontSize: 11 }} onClick={() => handlePay(b)}>Pay with Card</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="card">
        <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--navy)', letterSpacing: '.05em', textTransform: 'uppercase', marginBottom: 12 }}>Payment History</div>
        {payments.length === 0 ? (
          <div className="empty-state"><p>No payments yet</p></div>
        ) : (
          <table className="data-table">
            <thead><tr><th>Service</th><th>Provider</th><th>Amount</th><th>Method</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {payments.map(p => (
                <tr key={p.id}>
                  <td>{p.service_name}</td>
                  <td>{p.provider_name}</td>
                  <td style={{ fontWeight: 500 }}>R{parseFloat(p.amount)}</td>
                  <td style={{ textTransform: 'capitalize' }}>{p.method}</td>
                  <td><span className={`status-badge status-${p.status}`}>{p.status}</span></td>
                  <td>{formatDate(p.paid_at || p.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
