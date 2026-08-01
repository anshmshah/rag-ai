'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useDemoStore } from '@/stores/demoStore';
import { Button } from '@/components/ui/button';
import { Loader2, ServerOff } from 'lucide-react';
import { HealthService } from '@/services/HealthService';

export default function TryDemoPage() {
  const router = useRouter();
  const setDemoMode = useDemoStore((state) => state.setDemoMode);
  const [status, setStatus] = useState<'checking' | 'online' | 'offline' | 'fallback_accepted'>('checking');
  const [step, setStep] = useState(0);

  useEffect(() => {
    async function checkBackend() {
      try {
        await HealthService.checkHealth();
        setStatus('online');
        setDemoMode(false);
        setStep(1);
        setTimeout(() => setStep(2), 1000);
        setTimeout(() => router.push('/login'), 2000);
      } catch {
        setStatus('offline');
      }
    }
    checkBackend();
  }, [router, setDemoMode]);

  const acceptDemoMode = () => {
    setStatus('fallback_accepted');
    setDemoMode(true);
    setStep(1);
    setTimeout(() => setStep(2), 1500);
    setTimeout(() => router.push('/dashboard'), 3000);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center relative overflow-hidden p-4">
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/10 via-background to-background opacity-50 blur-3xl pointer-events-none" aria-hidden="true" />
      
      <div className="relative z-10 max-w-md w-full p-8 border border-border/50 bg-card shadow-2xl rounded-2xl">
        <h1 className="font-heading text-2xl font-bold mb-8 text-card-foreground">Workspace Initialization</h1>
        
        {status === 'checking' && (
          <div role="status" aria-live="polite" className="space-y-4 font-mono text-sm text-muted-foreground flex flex-col items-center py-8">
            <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
            <p>Probing backend infrastructure...</p>
          </div>
        )}

        {status === 'offline' && (
          <div role="alert" className="flex flex-col items-center text-center space-y-6">
            <div className="w-16 h-16 bg-destructive/10 border border-destructive flex items-center justify-center rounded-xl">
              <ServerOff className="w-8 h-8 text-destructive" />
            </div>
            <div>
              <h2 className="font-heading text-xl font-bold text-foreground">Backend Unavailable</h2>
              <p className="text-muted-foreground text-sm mt-2">
                Could not establish a connection to the .NET 8 API. The production services might be offline.
              </p>
            </div>
            <Button onClick={acceptDemoMode} className="w-full rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 h-12 shadow-sm focus-visible:ring-2 focus-visible:ring-primary">
              Continue in Demo Mode
            </Button>
          </div>
        )}

        {(status === 'online' || status === 'fallback_accepted') && (
          <div role="status" aria-live="polite" className="space-y-4 font-mono text-sm text-muted-foreground">
            <div className="flex items-center gap-3">
              <span className="text-primary">✓</span>
              <span className="text-foreground">
                {status === 'online' ? 'Backend Connection Established' : 'Bypassing Authentication Layer'}
              </span>
            </div>
            <div className="flex items-center gap-3">
              {step >= 1 ? <span className="text-primary">✓</span> : <Loader2 className="w-4 h-4 animate-spin text-primary" />}
              <span className={step >= 1 ? "text-foreground" : ""}>
                {status === 'online' ? 'Validating Security Context' : 'Loading Sample Document Indexes'}
              </span>
            </div>
            <div className="flex items-center gap-3">
              {step >= 2 ? <span className="text-primary">✓</span> : (step === 1 ? <Loader2 className="w-4 h-4 animate-spin text-primary" /> : <span className="w-4" />)}
              <span className={step >= 2 ? "text-foreground" : ""}>
                {status === 'online' ? 'Redirecting to Login...' : 'Establishing Mock API Connection'}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
