'use client';

import { useAuthStore } from '@/stores/authStore';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';
import { 
  LayoutDashboard, 
  Activity,
  MessageSquare, 
  FileText, 
  Upload, 
  History, 
  LogOut,
  Loader2
} from 'lucide-react';
import { useDemoStore } from '@/stores/demoStore';
import GuidedDemoGuide from '@/components/dashboard/GuidedDemoGuide';
import { DocentraMark } from '@/components/brand/DocentraLogo';

// Helper to decode JWT
function parseJwt (token: string) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

// Helper to get formatted breadcrumb title
function getBreadcrumbTitle(pathname: string): string {
  if (pathname === '/dashboard/health') return 'System Health';
  if (pathname.startsWith('/dashboard/chat')) return 'Chat';
  if (pathname === '/dashboard/documents') return 'Documents';
  if (pathname === '/dashboard/upload') return 'Upload';
  if (pathname === '/dashboard/sessions') return 'Sessions';
  if (pathname === '/dashboard/analytics') return 'Analytics';
  const segment = pathname.split('/').pop() || '';
  return segment.charAt(0).toUpperCase() + segment.slice(1);
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, logout, token, _hasHydrated } = useAuthStore();
  const isDemoMode = useDemoStore(state => state.isDemoMode);
  const router = useRouter();
  const pathname = usePathname();
  
  const userEmail = isDemoMode 
    ? 'recruiter@enterprise-saas.com' 
    : (token ? parseJwt(token)?.email : 'Unknown User');

  useEffect(() => {
    // Only perform route protection redirect after auth store hydration has completed
    if (_hasHydrated && !isAuthenticated && !isDemoMode) {
      router.push('/login');
    }
  }, [_hasHydrated, isAuthenticated, isDemoMode, router]);

  // If auth state is still hydrating, show deterministic loading screen to prevent premature redirect
  if (!_hasHydrated) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <span className="font-mono text-xs text-muted-foreground tracking-wider uppercase">Authenticating...</span>
        </div>
      </div>
    );
  }

  // If hydration is complete and user is not authenticated or in demo mode, block render until redirect triggers
  if (!isAuthenticated && !isDemoMode) return null;

  const navItems = [
    { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Analytics', href: '/dashboard/analytics', icon: Activity },
    { name: 'Chat', href: '/dashboard/chat', icon: MessageSquare },
    { name: 'Documents', href: '/dashboard/documents', icon: FileText },
    { name: 'Upload', href: '/dashboard/upload', icon: Upload },
    { name: 'Sessions', href: '/dashboard/sessions', icon: History },
  ];

  return (
    <>
      <a 
        href="#main-content" 
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-md focus:shadow-xl focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 font-mono text-sm font-semibold"
      >
        Skip to main content
      </a>

      <div className="flex h-screen bg-background overflow-hidden">
        {/* Sidebar */}
        <aside aria-label="Sidebar" className="w-64 border-r border-border bg-sidebar flex flex-col shrink-0">
          <Link href="/" className="h-16 flex items-center px-6 border-b border-border hover:bg-sidebar-accent/50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset gap-2.5" title="Return to Docentra Home" aria-label="Return to Docentra Home">
            <DocentraMark className="w-6 h-6 shrink-0" ariaHidden={true} />
            <span className="font-heading font-bold tracking-tight text-sidebar-foreground text-lg">Docentra</span>
          </Link>
          
          <nav aria-label="Dashboard navigation" className="flex-1 py-6 px-4 space-y-1">
            {navItems.map(item => {
              const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
              return (
                <Link key={item.name} href={item.href}
                  className={`flex items-center gap-3 px-3 py-2 text-sm font-mono transition-colors rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isActive 
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground shadow-sm font-semibold' 
                      : 'text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50'
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  {item.name}
                </Link>
              )
            })}
          </nav>

          <div className="p-4 border-t border-border bg-sidebar-accent/20">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-primary/20 text-primary flex items-center justify-center font-bold font-heading shrink-0 border border-primary/30 rounded-xl">
                {userEmail ? userEmail.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="flex flex-col overflow-hidden">
                <span className="font-heading font-bold text-sm truncate text-sidebar-foreground">{userEmail ? userEmail.split('@')[0] : 'User'}</span>
                <span className="font-mono text-xs text-muted-foreground truncate" title={userEmail || ''}>{userEmail || 'user@example.com'}</span>
              </div>
            </div>
            <button 
              onClick={() => { logout(); router.push('/'); }} 
              className="flex items-center gap-3 px-3 py-2 text-sm font-mono text-sidebar-foreground hover:bg-destructive hover:text-destructive-foreground transition-colors w-full border border-transparent hover:border-destructive rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-destructive"
              aria-label="Sign Out of Dashboard"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main id="main-content" tabIndex={-1} className="flex-1 flex flex-col min-w-0 focus:outline-none">
          <header className="h-16 flex items-center justify-between px-8 border-b border-border bg-background shrink-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-mono text-sm">
              {pathname === '/dashboard' ? (
                <span className="text-foreground font-semibold">Dashboard</span>
              ) : (
                <>
                  <Link 
                    href="/dashboard" 
                    className="text-muted-foreground hover:text-foreground transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded-sm px-1 -mx-1"
                  >
                    Dashboard
                  </Link>
                  <span className="text-border" aria-hidden="true">/</span>
                  <span className="text-foreground font-semibold" aria-current="page">
                    {getBreadcrumbTitle(pathname)}
                  </span>
                </>
              )}
            </nav>
            {isDemoMode && (
              <div className="px-3 py-1 bg-primary/10 border border-primary/30 text-primary text-xs font-mono flex items-center gap-2 rounded-md">
                <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                DEMO MODE
              </div>
            )}
          </header>
          
          <div className="flex-1 overflow-y-auto p-8 relative">
            {children}
            
            {/* Phase E Guided Demo Overlay Component */}
            <GuidedDemoGuide />
          </div>
        </main>
      </div>
    </>
  );
}
