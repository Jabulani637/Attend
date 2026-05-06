'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/', label: 'Home', icon: 'home' },
  { href: '/search', label: 'Search', icon: 'search', active: true },
  { href: '/payments', label: 'Pay', icon: 'pay' },
  { href: '/calls', label: 'Call', icon: 'call' },
  { href: '/profile', label: 'Profile', icon: 'profile' },
];

function NavIcon({ type, isActive }) {
  const color = isActive ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.4)';
  switch (type) {
    case 'home': return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2.5 7L8 2l5.5 5" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M4 8v5.5c0 .3.2.5.5.5h2.5V11a1 1 0 011-1h0a1 1 0 011 1v3h2.5c.3 0 .5-.2.5-.5V8" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
    case 'search': return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="7" cy="7" r="4.5" stroke={color} strokeWidth="1.5"/><path d="M10.5 10.5L13 13" stroke={color} strokeWidth="1.5" strokeLinecap="round"/></svg>;
    case 'pay': return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6.5" stroke={color} strokeWidth="1.5"/><path d="M5 8l2 2 4-4" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
    case 'call': return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M13 10.5c0 .3-.07.58-.2.83a1.7 1.7 0 01-.53.65c-.23.17-.5.26-.78.26-.28 0-.56-.09-.79-.26A1.76 1.76 0 0110.2 11.3a1.76 1.76 0 01-.2-.83V5.52c0-.3.07-.58.2-.83.13-.25.31-.47.53-.65.23-.17.5-.26.79-.26.28 0 .55.09.78.26.22.18.4.4.53.65.13.25.2.53.2.83v4.98z" stroke={color} strokeWidth="1.4"/><path d="M10.2 6a4 4 0 10-4.4 0" stroke={color} strokeWidth="1.4" strokeLinecap="round"/></svg>;
    case 'profile': return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="6" r="3" stroke={color} strokeWidth="1.4"/><path d="M2.5 14c0-3.04 2.46-5.5 5.5-5.5s5.5 2.46 5.5 5.5" stroke={color} strokeWidth="1.4" strokeLinecap="round"/></svg>;
    default: return null;
  }
}

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="sidebar">
      <Link href="/" className="nav-item" style={{ marginBottom: 4, textDecoration: 'none' }}>
        <div className="nav-icon">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="2" y="2" width="6" height="6" rx="1.5" fill="rgba(255,255,255,0.35)"/><rect x="10" y="2" width="6" height="6" rx="1.5" fill="rgba(255,255,255,0.35)"/><rect x="2" y="10" width="6" height="6" rx="1.5" fill="rgba(255,255,255,0.35)"/><rect x="10" y="10" width="6" height="6" rx="1.5" fill="rgba(255,255,255,0.35)"/></svg>
        </div>
      </Link>
      <div className="nav-divider" />

      {navItems.map(item => {
        const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
        return (
          <Link key={item.href} href={item.href} className={`nav-item ${isActive ? 'active' : ''}`} style={{ textDecoration: 'none' }}>
            <div className="nav-icon"><NavIcon type={item.icon} isActive={isActive} /></div>
            <div className="nav-label" style={isActive ? { color: 'rgba(255,255,255,0.9)' } : {}}>{item.label}</div>
          </Link>
        );
      })}

      <div className="nav-divider" />
      <div style={{ flex: 1 }} />
      <Link href="/settings" className={`nav-item ${pathname === '/settings' ? 'active' : ''}`} style={{ textDecoration: 'none' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <div style={{ width: 4, height: 4, borderRadius: '50%', background: 'rgba(255,255,255,0.3)', margin: '0 auto' }} />
          <div style={{ width: 4, height: 4, borderRadius: '50%', background: 'rgba(255,255,255,0.3)', margin: '0 auto' }} />
          <div style={{ width: 4, height: 4, borderRadius: '50%', background: 'rgba(255,255,255,0.3)', margin: '0 auto' }} />
        </div>
        <div className="nav-label" style={pathname === '/settings' ? { color: 'rgba(255,255,255,0.9)' } : {}}>Settings</div>
      </Link>
    </div>
  );
}
