'use client';
import { useAuth } from '@/lib/auth';
import Link from 'next/link';

export default function Topbar() {
  const { user, logout } = useAuth();

  return (
    <div className="topbar">
      <Link href="/" className="logo-area" style={{ textDecoration: 'none' }}>
        <div className="logo-mark">A</div>
        <span className="logo-text">LocalServe</span>
      </Link>
      <div className="topbar-right">
        {user && (
          <>
            <Link href="/payments" style={{ textDecoration: 'none' }}><div className="tb-pill">My bookings</div></Link>
            <div className="tb-pill" style={{ background: 'rgba(255,255,255,0.08)' }}>{user.location || 'Cape Town'}</div>
            <div className="tb-avatar" onClick={logout} title="Logout" style={{ cursor: 'pointer' }}>
              {user.initials || 'U'}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
