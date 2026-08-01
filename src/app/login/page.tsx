'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AuthService } from '@/services/AuthService';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/button';
import { Loader2, ServerOff } from 'lucide-react';
import { useDemoStore } from '@/stores/demoStore';
import { ErrorHandler } from '@/utils/ErrorHandler';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);
  const isDemoMode = useDemoStore((state) => state.isDemoMode);
  const setDemoMode = useDemoStore((state) => state.setDemoMode);
  
  const [email, setEmail] = useState(isDemoMode ? 'recruiter@enterprise-saas.com' : '');
  const [password, setPassword] = useState(isDemoMode ? 'demo123' : '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [backendFailed, setBackendFailed] = useState(false);
  const [isRegister, setIsRegister] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      if (isRegister) {
        await AuthService.register(email, password);
        setSuccess('');
        toast.success('Account created');
        const res = await AuthService.login(email, password);
        login(res.token);
        toast.success('Logged in successfully');
        router.push('/');
      } else {
        const res = await AuthService.login(email, password);
        login(res.token);
        toast.success('Logged in successfully');
        router.push('/');
      }
    } catch (err: any) {
      const msg = ErrorHandler.handle(err);
      if (isRegister && msg === 'Conflict') {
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
    setEmail('recruiter@enterprise-saas.com');
    setPassword('demo123');
  };

  if (backendFailed) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-sm border border-border bg-card p-8 shadow-2xl flex flex-col items-center text-center space-y-6 rounded-2xl">
          <div className="w-16 h-16 bg-destructive/10 border border-destructive flex items-center justify-center">
            <ServerOff className="w-8 h-8 text-destructive" />
          </div>
          <div>
            <h2 className="font-heading text-xl font-bold text-foreground">Connection Refused</h2>
            <p className="text-muted-foreground text-sm mt-2">
              The .NET 8 backend is unreachable. You cannot authenticate at this time.
            </p>
          </div>
          <Button onClick={acceptDemoMode} className="w-full rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 h-12">
            Continue in Demo Mode
          </Button>
          <Button variant="ghost" onClick={() => setBackendFailed(false)} className="w-full rounded-lg text-muted-foreground hover:text-foreground">
            Retry Connection
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm border border-border/50 bg-card p-8 shadow-2xl rounded-2xl">
        <div className="flex flex-col items-center mb-8">
          <div className="w-8 h-8 bg-primary mb-4" />
          <h1 className="font-heading text-2xl font-bold text-card-foreground">Access Console</h1>
          <p className="text-sm text-muted-foreground mt-2 text-center">
            {isDemoMode ? "Demo Mode Active. Use mock credentials." : "Enter your credentials to continue."}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-destructive/10 border border-destructive text-destructive text-sm font-mono">
            {error}
          </div>
        )}
        
        {success && (
          <div className="mb-4 p-3 bg-green-500/10 border border-green-500 text-green-500 text-sm font-mono">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-mono text-muted-foreground uppercase tracking-widest">Email</label>
            <input 
              type="email" 
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              className="w-full bg-input border border-border text-foreground px-3 py-2 text-sm focus:outline-none focus:border-primary transition-colors"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-mono text-muted-foreground uppercase tracking-widest">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              className="w-full bg-input border border-border text-foreground px-3 py-2 text-sm focus:outline-none focus:border-primary transition-colors"
            />
          </div>

          <Button type="submit" disabled={loading} className="w-full rounded-lg h-12 bg-primary text-primary-foreground hover:bg-primary/90 mt-4">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : isRegister ? "Create Account" : "Authenticate"}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <button 
            type="button" 
            onClick={() => { setIsRegister(!isRegister); setError(''); setSuccess(''); }}
            className="text-sm font-mono text-muted-foreground hover:text-primary transition-colors"
          >
            {isRegister ? "Already have an account? Log in" : "Need an account? Register"}
          </button>
        </div>
      </div>
    </div>
  );
}
