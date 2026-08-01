'use client';

import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { useAuthStore } from '@/stores/authStore';
import { useDemoStore } from '@/stores/demoStore';

export default function LandingNavbar() {
  const { isAuthenticated } = useAuthStore();
  const { isDemoMode } = useDemoStore();
  
  const isLoggedIn = isAuthenticated || isDemoMode;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-4 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 bg-primary" />
        <span className="font-heading font-bold text-lg tracking-tight text-foreground">KineticLogic</span>
      </div>
      <nav className="hidden md:flex items-center gap-6">
        {isLoggedIn ? (
          <Link href="/dashboard" className={buttonVariants({ className: "rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 px-6" })}>
            Open Workspace
          </Link>
        ) : (
          <>
            <Link href="/login" className="text-sm font-mono text-muted-foreground hover:text-primary transition-colors">Log in</Link>
            <Link href="/try-demo" className={buttonVariants({ className: "rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 px-6" })}>
              Try Demo
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}
