'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { HealthService, HealthResponse } from '@/services/HealthService';
import { Activity, RefreshCcw, Clock, ShieldCheck, Server, AlertTriangle, XCircle, Info } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatDistanceToNow, format } from 'date-fns';
import { Database, HardDrive, Cpu, Cog, LayoutGrid, Key } from 'lucide-react';

interface TimelineEvent {
  time: string;
  status: string;
}

export default function HealthDashboardPage() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const fetchHealth = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    setError(null);
    try {
      const data = await HealthService.checkHealth();
      setHealth(data);
      
      const timeStr = format(new Date(), 'HH:mm:ss');
      setTimeline(prev => {
        const newTimeline = [{ time: timeStr, status: data.status }, ...prev];
        return newTimeline.slice(0, 5); // Keep last 5
      });
      
      if (isManual) {
        toast.success('Health status updated.');
      }
    } catch {
      // Handled by HealthService returning Offline fallback, but just in case
      setError('The Health service is currently unavailable.');
    } finally {
      setLoading(false);
      if (isManual) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchHealth();
    
    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (timerRef.current) clearInterval(timerRef.current);
      } else {
        fetchHealth();
        timerRef.current = setInterval(() => fetchHealth(), 30000);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    timerRef.current = setInterval(() => fetchHealth(), 30000);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [fetchHealth]);

  const getStatusColor = (status: string) => {
    const s = status.toLowerCase();
    if (s.includes('healthy') || s.includes('operational')) return 'text-green-500 bg-green-500/10 border-green-500/20';
    if (s.includes('offline') || s.includes('error')) return 'text-destructive bg-destructive/10 border-destructive/20';
    return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
  };

  const getStatusIcon = (status: string) => {
    const s = status.toLowerCase();
    if (s.includes('healthy') || s.includes('operational')) return <ShieldCheck className="w-8 h-8 text-green-500" />;
    if (s.includes('offline') || s.includes('error')) return <XCircle className="w-8 h-8 text-destructive" />;
    return <AlertTriangle className="w-8 h-8 text-yellow-500" />;
  };
  
  const getDisplayStatus = (status: string) => {
    const s = status.toLowerCase();
    if (s.includes('healthy')) return 'Operational';
    if (s.includes('error') || s.includes('offline')) return 'Offline';
    return 'Degraded';
  };

  if (error && !health) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <h1 className="font-heading text-3xl font-bold">System Health</h1>
        <div role="alert" className="border border-border/50 bg-card p-12 flex flex-col items-center text-center space-y-4 rounded-2xl shadow-sm">
          <AlertTriangle className="w-12 h-12 text-destructive" />
          <p className="font-mono text-muted-foreground">{error}</p>
          <button 
            onClick={() => fetchHealth(true)} 
            className="px-6 py-2 bg-primary text-primary-foreground font-mono text-sm hover:bg-primary/90 transition-colors rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold flex items-center gap-3">
            System Health
            {!loading && health && (
              <span className="flex h-3 w-3 relative" aria-hidden="true">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${health.status.toLowerCase().includes('offline') ? 'bg-destructive' : 'bg-green-400'}`}></span>
                <span className={`relative inline-flex rounded-full h-3 w-3 ${health.status.toLowerCase().includes('offline') ? 'bg-destructive' : 'bg-green-500'}`}></span>
              </span>
            )}
          </h1>
          <p className="text-muted-foreground mt-1">Enterprise Platform Monitoring</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground bg-muted/50 px-3 py-1.5 border border-border/50 rounded-lg">
            <RefreshCcw className="w-3 h-3" />
            Auto Refresh: 30s
          </div>
          <button 
            onClick={() => fetchHealth(true)}
            disabled={loading || refreshing}
            className="flex items-center gap-2 px-4 py-2 border border-border/50 bg-card hover:bg-muted text-sm font-mono transition-colors disabled:opacity-50 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <RefreshCcw className={`w-4 h-4 ${(loading || refreshing) ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {loading && !health ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 border border-border/50 bg-card p-6 h-48 animate-pulse rounded-2xl shadow-sm" />
          <div className="border border-border/50 bg-card p-6 h-48 animate-pulse rounded-2xl shadow-sm" />
        </div>
      ) : health ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Main Status Card */}
          <div className="md:col-span-2 border border-border/50 bg-card p-8 flex flex-col justify-center relative overflow-hidden group hover:border-primary/20 transition-colors rounded-2xl shadow-sm">
            <div className={`absolute top-0 left-0 w-1 h-full ${health.status.toLowerCase().includes('offline') ? 'bg-destructive' : health.status.toLowerCase().includes('healthy') ? 'bg-green-500' : 'bg-yellow-500'}`} />
            
            <div className="flex items-start justify-between">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  {getStatusIcon(health.status)}
                  <h2 className="font-heading text-4xl font-bold tracking-tight">
                    {getDisplayStatus(health.status)}
                  </h2>
                </div>
                
                <div className="space-y-1 mt-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground font-mono">
                    <Server className="w-4 h-4" />
                    <span>Connection:</span>
                    <span className={`font-bold ${health.status.toLowerCase().includes('offline') ? 'text-destructive' : 'text-foreground'}`}>
                      {health.status.toLowerCase().includes('offline') ? '● Disconnected' : '● Connected'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground font-mono">
                    <Activity className="w-4 h-4" />
                    <span>Response Time:</span>
                    <span className="text-foreground">{health.latencyMs} ms</span>
                  </div>
                </div>
              </div>

              <div className={`px-4 py-1.5 border rounded-full text-sm font-mono font-medium flex items-center gap-2 ${getStatusColor(health.status)}`}>
                <div className={`w-2 h-2 rounded-full ${health.status.toLowerCase().includes('offline') ? 'bg-destructive' : health.status.toLowerCase().includes('healthy') ? 'bg-green-500' : 'bg-yellow-500'}`} />
                {health.status}
              </div>
            </div>
          </div>

          {/* System Info Card */}
          <div className="border border-border/50 bg-card p-6 space-y-6 hover:border-primary/20 transition-colors rounded-2xl shadow-sm">
            <h3 className="font-heading text-lg font-bold flex items-center gap-2 border-b border-border/50 pb-2">
              <Info className="w-5 h-5 text-muted-foreground" /> System Info
            </h3>
            
            <div className="space-y-4">
              <div>
                <p className="text-xs text-muted-foreground font-mono uppercase tracking-wider mb-1">Version</p>
                <p className="text-sm font-medium">{health.version}</p>
              </div>
              
              <div>
                <p className="text-xs text-muted-foreground font-mono uppercase tracking-wider mb-1">Last Checked</p>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">{formatDistanceToNow(new Date(health.timestamp), { addSuffix: true })}</span>
                  <span className="text-xs text-muted-foreground">{format(new Date(health.timestamp), 'HH:mm:ss')}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Timeline Card */}
          <div className="md:col-span-3 border border-border/50 bg-card p-6 hover:border-primary/20 transition-colors rounded-2xl shadow-sm">
            <h3 className="font-heading text-lg font-bold flex items-center gap-2 border-b border-border/50 pb-4 mb-4">
              <Clock className="w-5 h-5 text-muted-foreground" /> Status Timeline
            </h3>
            
            {timeline.length > 0 ? (
              <div className="flex items-center gap-2 overflow-x-auto pb-2">
                {timeline.map((event, i) => (
                  <div key={i} className="flex items-center shrink-0">
                    <div className="flex flex-col items-center gap-2 p-3 border border-border/50 bg-muted/20 min-w-[120px] rounded-xl">
                      <span className="text-xs font-mono text-muted-foreground">{event.time}</span>
                      <span className={`text-sm font-bold ${event.status.toLowerCase().includes('offline') ? 'text-destructive' : event.status.toLowerCase().includes('healthy') ? 'text-green-500' : 'text-yellow-500'}`}>
                        {getDisplayStatus(event.status)}
                      </span>
                    </div>
                    {i < timeline.length - 1 && (
                      <div className="w-8 h-[1px] bg-border mx-2" />
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground font-mono">No timeline data available.</p>
            )}
          </div>

          {/* Service Status Cards */}
          {health.checks && (
            <div className="md:col-span-3 mt-4 space-y-4">
              <h3 className="font-heading text-xl font-bold flex items-center gap-2 border-b border-border/50 pb-2">
                <LayoutGrid className="w-5 h-5 text-primary" /> Core Services
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { label: 'API Layer', status: health.checks.api, icon: <Activity className="w-5 h-5" /> },
                  { label: 'SQL Database', status: health.checks.database, icon: <Database className="w-5 h-5" /> },
                  { label: 'Qdrant Vector DB', status: health.checks.qdrant, icon: <Server className="w-5 h-5" /> },
                  { label: 'File Storage', status: health.checks.storage, icon: <HardDrive className="w-5 h-5" /> },
                  { label: 'Background Workers', status: health.checks.backgroundWorker, icon: <Cpu className="w-5 h-5" /> },
                  { label: 'Configuration', status: health.checks.configuration?.status || 'Unknown', icon: <Cog className="w-5 h-5" />, extra: health.checks.configuration?.missingKeys?.length ? `${health.checks.configuration.missingKeys.length} Missing Keys` : null }
                ].map((service, idx) => (
                  <div key={idx} className="border border-border/50 bg-card p-4 flex items-center justify-between group hover:border-primary/30 transition-colors rounded-xl shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg bg-muted ${service.status.toLowerCase().includes('healthy') ? 'text-green-500 group-hover:bg-green-500/10' : 'text-destructive group-hover:bg-destructive/10'} transition-colors`}>
                        {service.icon}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-semibold">{service.label}</span>
                        {service.extra && <span className="text-xs text-destructive flex items-center gap-1 mt-0.5"><Key className="w-3 h-3"/> {service.extra}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${service.status.toLowerCase().includes('healthy') ? 'bg-green-500' : 'bg-destructive animate-pulse'}`} />
                      <span className="text-xs font-mono font-medium text-muted-foreground uppercase">{service.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="border border-border/50 bg-card p-12 text-center text-muted-foreground font-mono rounded-2xl shadow-sm">
          No health information is currently available.
        </div>
      )}
    </div>
  );
}
