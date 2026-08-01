'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { AuthService } from '@/services/AuthService';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/button';
import { Loader2, ServerOff, ArrowLeft, Sparkles } from 'lucide-react';
import { useDemoStore } from '@/stores/demoStore';
import { ErrorHandler } from '@/utils/ErrorHandler';
import { DocentraMark } from '@/components/brand/DocentraLogo';
import toast from 'react-hot-toast';

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const intent = searchParams.get('intent');

  const { isAuthenticated, login, _hasHydrated } = useAuthStore();
  const isDemoMode = useDemoStore((state) => state.isDemoMode);
  const setDemoMode = useDemoStore((state) => state.setDemoMode);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [backendFailed, setBackendFailed] = useState(false);

  const targetDashboardUrl = intent ? `/dashboard?intent=${encodeURIComponent(intent)}` : '/dashboard';
  const targetLoginUrl = intent ? `/login?intent=${encodeURIComponent(intent)}` : '/login';

  // If already authenticated and store has hydrated, redirect to dashboard
  useEffect(() => {
    if (_hasHydrated && isAuthenticated) {
      router.replace(targetDashboardUrl);
    }
  }, [_hasHydrated, isAuthenticated, router, targetDashboardUrl]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      await AuthService.register(email, password);
      toast.success('Account created successfully');
      const res = await AuthService.login(email, password);
      login(res.token);
      toast.success('Logged in successfully');
      router.push(targetDashboardUrl);
    } catch (err: unknown) {
      const msg = ErrorHandler.handle(err);
      if (msg === 'Conflict') {
        setError('An account with this email already exists.');
      } else if (msg.includes('connect to the server') || msg.includes('timed out') || msg.includes('temporarily unavailable')) {
        setBackendFailed(true);
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const acceptDemoMode = () => {
    setDemoMode(true);
    setBackendFailed(false);
    router.push(targetDashboardUrl);
  };

  // If store is still hydrating or already authenticated, show lightweight transition
  if (!_hasHydrated || isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <span className="font-mono text-xs text-muted-foreground uppercase tracking-wider">
            {isAuthenticated ? 'Redirecting to workspace...' : 'Loading...'}
          </span>
        </div>
      </div>
    );
  }

  if (backendFailed) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <Link 
          href="/" 
          className="inline-flex items-center gap-1.5 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors mb-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded px-2 py-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Docentra
        </Link>
        <div className="w-full max-w-sm border border-border bg-card p-8 shadow-2xl flex flex-col items-center text-center space-y-6 rounded-2xl">
          <div className="w-16 h-16 bg-destructive/10 border border-destructive flex items-center justify-center rounded-xl">
            <ServerOff className="w-8 h-8 text-destructive" />
          </div>
          <div>
            <h2 className="font-heading text-xl font-bold text-foreground">Connection Refused</h2>
            <p className="text-muted-foreground text-sm mt-2 font-mono">
              The .NET 8 backend is unreachable. You cannot register at this time.
            </p>
          </div>
          <Button onClick={acceptDemoMode} className="w-full rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 h-12 font-mono text-sm">
            Continue in Demo Mode
          </Button>
          <Button variant="ghost" onClick={() => setBackendFailed(false)} className="w-full rounded-lg text-muted-foreground hover:text-foreground font-mono text-sm">
            Retry Connection
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative">
      <div className="w-full max-w-sm">
        {/* Subtle navigation back to public product site */}
        <div className="mb-4">
          <Link 
            href="/" 
            className="inline-flex items-center gap-1.5 text-xs font-mono text-muted-foreground hover:text-primary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded px-2 py-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Docentra
          </Link>
        </div>

        <div className="border border-border/50 bg-card p-8 shadow-2xl rounded-2xl">
          <div className="flex flex-col items-center mb-8">
            <Link 
              href="/" 
              className="flex flex-col items-center group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg p-2 transition-transform hover:scale-105"
              title="Return to Docentra Home"
              aria-label="Return to Docentra Home"
            >
              <DocentraMark className="w-10 h-10 mb-2 shrink-0 shadow-md rounded-lg" ariaHidden={true} />
              <span className="font-heading font-bold text-xl tracking-tight text-foreground group-hover:text-primary transition-colors">
                Docentra
              </span>
            </Link>

            {intent === 'guided-demo' && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 mt-3 bg-primary/10 border border-primary/30 text-primary text-xs font-mono rounded-full animate-in fade-in">
                <Sparkles className="w-3 h-3" />
                <span>Guided Demo Registration</span>
              </div>
            )}

            <h1 className="font-heading text-xl font-bold text-card-foreground mt-3">
              Create Account
            </h1>
            <p className="text-sm text-muted-foreground mt-1 text-center font-mono">
              {intent === 'guided-demo'
                ? "Register to launch the interactive Guided Demo."
                : isDemoMode 
                  ? "Demo Mode Active. Enter any credentials." 
                  : "Register to access your enterprise workspace."}
            </p>
          </div>

          {error && (
            <div id="register-error" role="alert" className="mb-4 p-3 bg-destructive/10 border border-destructive text-destructive text-sm font-mono rounded-md">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="register-email" className="text-xs font-mono text-muted-foreground uppercase tracking-widest">
                Email
              </label>
              <input 
                id="register-email"
                type="email" 
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoComplete="email"
                aria-describedby={error ? "register-error" : undefined}
                className="w-full bg-input border border-border text-foreground px-3 py-2 text-sm rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary transition-colors font-mono"
              />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="register-password" className="text-xs font-mono text-muted-foreground uppercase tracking-widest">
                Password
              </label>
              <input 
                id="register-password"
                type="password" 
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                autoComplete="new-password"
                className="w-full bg-input border border-border text-foreground px-3 py-2 text-sm rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary transition-colors font-mono"
              />
            </div>

            <Button type="submit" disabled={loading} className="w-full rounded-lg h-12 bg-primary text-primary-foreground hover:bg-primary/90 mt-4 focus-visible:ring-2 focus-visible:ring-primary font-mono text-sm font-semibold">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Create Account"}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <Link 
              href={targetLoginUrl}
              className="text-xs font-mono text-muted-foreground hover:text-primary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded p-1 inline-block"
            >
              Already have an account? Log in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    }>
      <RegisterForm />
    </Suspense>
  );
}
