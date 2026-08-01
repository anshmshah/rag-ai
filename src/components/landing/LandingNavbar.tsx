'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { buttonVariants } from '@/components/ui/button';
import { useAuthStore } from '@/stores/authStore';
import { useDemoStore } from '@/stores/demoStore';
import { LogOut, FileText, History, Activity, LayoutDashboard, Menu, X } from 'lucide-react';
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

export default function LandingNavbar() {
  const { isAuthenticated, token, logout } = useAuthStore();
  const { isDemoMode } = useDemoStore();
  const router = useRouter();
  const pathname = usePathname();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const isLoggedIn = isAuthenticated || isDemoMode;
  
  const userEmail = isDemoMode 
    ? 'recruiter@enterprise-saas.com' 
    : (token ? parseJwt(token)?.email : '');

  const avatarLetter = userEmail ? userEmail.charAt(0).toUpperCase() : 'U';

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Handle escape key
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    router.push('/');
  };

  const tryDemoHref = isLoggedIn ? '/dashboard?intent=guided-demo' : '/register?intent=guided-demo';

  return (
    <>
      <a 
        href="#main-content" 
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-md focus:shadow-xl focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 font-mono text-sm font-semibold"
      >
        Skip to main content
      </a>

      <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-8 py-4 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <Link 
            href="/" 
            className="flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm px-1 py-0.5 transition-opacity hover:opacity-90" 
            aria-label="Docentra Home"
          >
            <DocentraMark className="w-7 h-7 shrink-0" ariaHidden={true} />
            <span className="font-heading font-bold text-xl tracking-tight text-foreground">Docentra</span>
          </Link>
        </div>
        
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
          <Link href={pathname === '/' ? '#architecture' : '/#architecture'} onClick={() => setMobileMenuOpen(false)} className="text-sm font-mono text-muted-foreground hover:text-primary transition-colors focus-visible:text-primary">Architecture</Link>
          <Link href={pathname === '/' ? '#features' : '/#features'} onClick={() => setMobileMenuOpen(false)} className="text-sm font-mono text-muted-foreground hover:text-primary transition-colors focus-visible:text-primary">Features</Link>
          <Link href={pathname === '/' ? '#tech-stack' : '/#tech-stack'} onClick={() => setMobileMenuOpen(false)} className="text-sm font-mono text-muted-foreground hover:text-primary transition-colors focus-visible:text-primary">Tech Stack</Link>
          
          <div className="h-4 w-px bg-border mx-2" />
          
          {isLoggedIn ? (
            <div className="flex items-center gap-4">
              <Link href="/dashboard" className={buttonVariants({ className: "rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 px-6 font-mono text-sm" })}>
                Open Workspace
              </Link>
              
              <div className="relative" ref={dropdownRef}>
                <button 
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="w-10 h-10 bg-primary/20 text-primary flex items-center justify-center font-bold font-heading border border-primary/30 rounded-xl hover:bg-primary/30 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  aria-label="Open user account menu"
                  aria-expanded={dropdownOpen}
                  aria-haspopup="true"
                >
                  {avatarLetter}
                </button>
                
                {dropdownOpen && (
                  <div 
                    role="menu"
                    aria-label="User account options"
                    className="absolute right-0 mt-2 w-64 bg-card border border-border/50 rounded-xl shadow-xl overflow-hidden flex flex-col py-2 animate-in fade-in slide-in-from-top-2 duration-200"
                  >
                    <div className="px-4 py-3 border-b border-border/50 bg-muted/20">
                      <p className="font-heading font-bold text-sm text-foreground truncate">{userEmail.split('@')[0]}</p>
                      <p className="font-mono text-xs text-muted-foreground truncate" title={userEmail}>{userEmail}</p>
                    </div>
                    <div className="py-2 flex flex-col">
                      <Link role="menuitem" href="/dashboard" className="px-4 py-2 text-sm font-mono hover:bg-muted transition-colors flex items-center gap-2 focus:bg-muted focus:outline-none focus-visible:ring-1 focus-visible:ring-primary" onClick={() => setDropdownOpen(false)}>
                        <LayoutDashboard className="w-4 h-4" /> Workspace
                      </Link>
                      <Link role="menuitem" href="/dashboard/documents" className="px-4 py-2 text-sm font-mono hover:bg-muted transition-colors flex items-center gap-2 focus:bg-muted focus:outline-none focus-visible:ring-1 focus-visible:ring-primary" onClick={() => setDropdownOpen(false)}>
                        <FileText className="w-4 h-4" /> Documents
                      </Link>
                      <Link role="menuitem" href="/dashboard/sessions" className="px-4 py-2 text-sm font-mono hover:bg-muted transition-colors flex items-center gap-2 focus:bg-muted focus:outline-none focus-visible:ring-1 focus-visible:ring-primary" onClick={() => setDropdownOpen(false)}>
                        <History className="w-4 h-4" /> Sessions
                      </Link>
                      <Link role="menuitem" href="/dashboard/health" className="px-4 py-2 text-sm font-mono hover:bg-muted transition-colors flex items-center gap-2 focus:bg-muted focus:outline-none focus-visible:ring-1 focus-visible:ring-primary" onClick={() => setDropdownOpen(false)}>
                        <Activity className="w-4 h-4" /> System Health
                      </Link>
                    </div>
                    <div className="border-t border-border/50 pt-2 pb-1">
                      <button role="menuitem" onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm font-mono text-destructive hover:bg-destructive/10 transition-colors flex items-center gap-2 focus:bg-destructive/10 focus:outline-none focus-visible:ring-1 focus-visible:ring-destructive">
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link href="/login" className="text-sm font-mono text-muted-foreground hover:text-primary transition-colors focus:outline-none focus-visible:text-primary">Log in</Link>
              <Link href={tryDemoHref} className={buttonVariants({ className: "rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 px-6 font-mono text-sm font-semibold" })}>
                Try Demo
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile Menu Toggle */}
        <button 
          id="mobile-menu-toggle"
          className="md:hidden text-foreground p-2 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-controls="mobile-menu"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <nav 
            id="mobile-menu"
            aria-label="Mobile navigation"
            className="absolute top-full left-0 right-0 bg-background border-b border-border/50 p-4 flex flex-col gap-4 md:hidden shadow-xl animate-in slide-in-from-top-2 z-50"
          >
            <div className="flex flex-col gap-4 p-2">
              <Link href={pathname === '/' ? '#architecture' : '/#architecture'} onClick={() => setMobileMenuOpen(false)} className="text-sm font-mono text-muted-foreground hover:text-primary transition-colors focus-visible:text-primary">Architecture</Link>
              <Link href={pathname === '/' ? '#features' : '/#features'} onClick={() => setMobileMenuOpen(false)} className="text-sm font-mono text-muted-foreground hover:text-primary transition-colors focus-visible:text-primary">Features</Link>
              <Link href={pathname === '/' ? '#tech-stack' : '/#tech-stack'} onClick={() => setMobileMenuOpen(false)} className="text-sm font-mono text-muted-foreground hover:text-primary transition-colors focus-visible:text-primary">Tech Stack</Link>
            </div>
            <div className="h-px bg-border/50" />
            {isLoggedIn ? (
              <div className="flex flex-col gap-4 p-2">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-primary/20 text-primary flex items-center justify-center font-bold font-heading border border-primary/30 rounded-xl shrink-0">
                    {avatarLetter}
                  </div>
                  <div className="flex flex-col overflow-hidden">
                    <p className="font-heading font-bold text-sm text-foreground truncate">{userEmail.split('@')[0]}</p>
                    <p className="font-mono text-xs text-muted-foreground truncate">{userEmail}</p>
                  </div>
                </div>
                <Link href="/dashboard" className={buttonVariants({ className: "w-full rounded-lg bg-primary text-primary-foreground hover:bg-primary/90" })} onClick={() => setMobileMenuOpen(false)}>
                  Open Workspace
                </Link>
                <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm font-mono text-destructive bg-destructive/5 rounded-md hover:bg-destructive/10 transition-colors flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-destructive">
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-4 p-2">
                <Link href="/login" className="w-full text-center px-4 py-2 text-sm font-mono text-muted-foreground hover:text-primary transition-colors border border-border/50 rounded-lg focus:outline-none focus-visible:border-primary" onClick={() => setMobileMenuOpen(false)}>Log in</Link>
                <Link href={tryDemoHref} className={buttonVariants({ className: "w-full rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 font-mono text-sm font-semibold" })} onClick={() => setMobileMenuOpen(false)}>
                  Try Demo
                </Link>
              </div>
            )}
          </nav>
        )}
      </header>
    </>
  );
}
