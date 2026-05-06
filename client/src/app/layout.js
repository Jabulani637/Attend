'use client';
import './globals.css';
import { AuthProvider, useAuth } from '@/lib/auth';
import { usePathname } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import Topbar from '@/components/Topbar';

function AppShell({ children }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const authPages = ['/login', '/register', '/forgot-password', '/reset-password'];
  const isAuthPage = authPages.some(p => pathname?.startsWith(p));

  if (loading) {
    return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', fontFamily: 'var(--font-heading)', color: 'var(--navy)' }}>Loading...</div>;
  }

  if (isAuthPage || !user) {
    return <>{children}</>;
  }

  const isSearchPage = pathname === '/search' || pathname === '/';

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="app-main">
        <Topbar />
        {isSearchPage ? children : <div className="app-content">{children}</div>}
      </div>
    </div>
  );
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>LocalServe</title>
        <meta name="description" content="LocalServe - Book local barbers, salons and beauty services in Cape Town" />
      </head>
      <body>
        <AuthProvider>
          <AppShell>{children}</AppShell>
        </AuthProvider>
      </body>
    </html>
  );
}
