'use client';

import { useAuthStore } from '@/stores/authStore';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';
import { 
  LayoutDashboard, 
  MessageSquare, 
  FileText, 
  Upload, 
  History, 
  Settings,
  LogOut
} from 'lucide-react';
import { useDemoStore } from '@/stores/demoStore';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, logout } = useAuthStore();
  const isDemoMode = useDemoStore(state => state.isDemoMode);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isAuthenticated && !isDemoMode) {
      router.push('/login');
    }
  }, [isAuthenticated, isDemoMode, router]);

  if (!isAuthenticated && !isDemoMode) return null;

  const navItems = [
    { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Chat', href: '/dashboard/chat', icon: MessageSquare },
    { name: 'Documents', href: '/dashboard/documents', icon: FileText },
    { name: 'Upload', href: '/dashboard/upload', icon: Upload },
    { name: 'Sessions', href: '/dashboard/sessions', icon: History },
  ];

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-sidebar flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-border">
          <div className="w-6 h-6 bg-primary mr-3" />
          <span className="font-heading font-bold tracking-tight text-sidebar-foreground">KineticLogic</span>
        </div>
        
        <nav className="flex-1 py-6 px-4 space-y-1">
          {navItems.map(item => {
            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
            return (
              <Link key={item.name} href={item.href}
                className={`flex items-center gap-3 px-3 py-2 text-sm font-mono transition-colors ${
                  isActive 
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground border-l-2 border-primary' 
                    : 'text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50 border-l-2 border-transparent'
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.name}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-border">
          <button onClick={() => { logout(); router.push('/'); }} className="flex items-center gap-3 px-3 py-2 text-sm font-mono text-sidebar-foreground/70 hover:text-destructive transition-colors w-full">
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 flex items-center justify-between px-8 border-b border-border bg-background">
          <div className="font-mono text-sm text-muted-foreground flex items-center gap-2">
            <span>Dashboard</span>
            {pathname !== '/dashboard' && (
              <>
                <span className="text-border">/</span>
                <span className="text-foreground capitalize">{pathname.split('/').pop()}</span>
              </>
            )}
          </div>
          {isDemoMode && (
            <div className="px-3 py-1 bg-primary/10 border border-primary/30 text-primary text-xs font-mono flex items-center gap-2">
              <span className="w-2 h-2 bg-primary animate-pulse" />
              DEMO MODE
            </div>
          )}
        </header>
        <div className="flex-1 overflow-auto p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
