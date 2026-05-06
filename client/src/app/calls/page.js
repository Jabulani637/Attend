'use client';
import { useState, useEffect } from 'react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function CallsPage() {
  const { user } = useAuth();
  const [calls, setCalls] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/calls')
      .then(c => { setCalls(c); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const formatDuration = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return m > 0 ? `${m}m ${sec}s` : `${sec}s`;
  };

  const formatDate = (d) => new Date(d).toLocaleString('en-ZA', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

  if (loading) return <div className="empty-state"><p>Loading...</p></div>;

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1 className="page-title">Calls</h1>
        <p className="page-subtitle">Your call history with providers</p>
      </div>

      <div className="card">
        {calls.length === 0 ? (
          <div className="empty-state">
            <svg width="40" height="40" viewBox="0 0 16 16" fill="none"><path d="M13 10.5c0 .3-.07.58-.2.83a1.7 1.7 0 01-.53.65c-.23.17-.5.26-.78.26-.28 0-.56-.09-.79-.26A1.76 1.76 0 0110.2 11.3a1.76 1.76 0 01-.2-.83V5.52c0-.3.07-.58.2-.83.13-.25.31-.47.53-.65.23-.17.5-.26.79-.26.28 0 .55.09.78.26.22.18.4.4.53.65.13.25.2.53.2.83v4.98z" stroke="#aaa" strokeWidth="1.4"/><path d="M10.2 6a4 4 0 10-4.4 0" stroke="#aaa" strokeWidth="1.4" strokeLinecap="round"/></svg>
            <p>No calls yet. Call a provider from the Search page.</p>
          </div>
        ) : (
          calls.map(c => {
            const isOutgoing = c.caller_id === user?.id;
            const otherName = isOutgoing ? c.receiver_name : c.caller_name;
            const otherInitials = isOutgoing ? c.receiver_initials : c.caller_initials;
            const otherColor = isOutgoing ? c.receiver_color : c.caller_color;
            return (
              <div key={c.id} className="call-item">
                <div className="p-avatar" style={{ background: otherColor }}>{otherInitials}</div>
                <div className="call-info">
                  <div className="call-name">{otherName} {isOutgoing ? '(outgoing)' : '(incoming)'}</div>
                  <div className="call-time">{formatDate(c.created_at)}</div>
                </div>
                <div className="call-duration">{formatDuration(c.duration)}</div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
