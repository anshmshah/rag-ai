'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { 
  Activity, 
  ShieldCheck, 
  AlertTriangle, 
  XCircle, 
  FileText, 
  MessageSquare, 
  Zap, 
  RefreshCcw, 
  ArrowRight, 
  Database, 
  HardDrive, 
  Cpu, 
  Cog, 
  Server, 
  Upload, 
  Plus, 
  CheckCircle2
} from 'lucide-react';
import toast from 'react-hot-toast';
import { HealthService, HealthResponse } from '@/services/HealthService';
import { DocumentService } from '@/services/DocumentService';
import { SessionService } from '@/services/SessionService';
import { Document, ChatSession } from '@/types/backend';

interface AnalyticsData {
  health: HealthResponse | null;
  healthError: boolean;
  docs: Document[] | null;
  docsError: boolean;
  sessions: ChatSession[] | null;
  sessionsError: boolean;
  lastUpdated: Date | null;
}

export default function AnalyticsPage() {
  const router = useRouter();
  const [data, setData] = useState<AnalyticsData>({
    health: null,
    healthError: false,
    docs: null,
    docsError: false,
    sessions: null,
    sessionsError: false,
    lastUpdated: null,
  });

  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAnalytics = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);

    try {
      const [healthRes, docsRes, sessionsRes] = await Promise.allSettled([
        HealthService.checkHealth(),
        DocumentService.getDocuments(),
        SessionService.getSessions(),
      ]);

      const health = healthRes.status === 'fulfilled' ? healthRes.value : null;
      const isHealthOffline = healthRes.status === 'rejected' || (health?.isOffline ?? false);

      const docs = docsRes.status === 'fulfilled' ? docsRes.value : null;
      const docsError = docsRes.status === 'rejected';

      const sessions = sessionsRes.status === 'fulfilled' ? sessionsRes.value : null;
      const sessionsError = sessionsRes.status === 'rejected';

      setData({
        health,
        healthError: isHealthOffline,
        docs: docs ?? null,
        docsError,
        sessions: sessions ?? null,
        sessionsError,
        lastUpdated: new Date(),
      });

      if (isManual) {
        toast.success('Operational analytics refreshed.');
      }
    } catch (err) {
      console.error('Failed to load operational analytics:', err);
      if (isManual) {
        toast.error('Failed to refresh some analytics data.');
      }
    } finally {
      setInitialLoading(false);
      if (isManual) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics(false);
  }, [fetchAnalytics]);

  // Format date helper with fallback
  const formatItemDate = (dateStr?: string) => {
    if (!dateStr) return '—';
    try {
      return format(new Date(dateStr), 'MMM d, yyyy HH:mm');
    } catch {
      return dateStr;
    }
  };

  // Status helper functions
  const getStatusBadge = (status?: string, isOffline?: boolean) => {
    if (isOffline) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono font-medium text-destructive bg-destructive/10 border border-destructive/20">
          <XCircle className="w-3.5 h-3.5" />
          Unavailable
        </span>
      );
    }

    const s = (status || '').toLowerCase();
    if (s === 'healthy' || s === 'operational') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono font-medium text-green-500 bg-green-500/10 border border-green-500/20">
          <ShieldCheck className="w-3.5 h-3.5" />
          Healthy
        </span>
      );
    }
    if (s === 'degraded') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono font-medium text-yellow-500 bg-yellow-500/10 border border-yellow-500/20">
          <AlertTriangle className="w-3.5 h-3.5" />
          Degraded
        </span>
      );
    }
    if (s === 'unhealthy' || s === 'offline') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono font-medium text-destructive bg-destructive/10 border border-destructive/20">
          <XCircle className="w-3.5 h-3.5" />
          Unhealthy
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono font-medium text-muted-foreground bg-muted border border-border">
        Unknown
      </span>
    );
  };

  // Evaluation of Attention Status
  const renderAttentionPanel = () => {
    if (data.healthError || !data.health) {
      return (
        <div className="p-5 border border-destructive/30 bg-destructive/5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-2 bg-destructive/10 text-destructive rounded-xl shrink-0 mt-0.5">
              <XCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-heading text-sm font-semibold text-foreground">
                Health Service Unreachable
              </h3>
              <p className="text-xs font-mono text-muted-foreground mt-0.5">
                The frontend was unable to connect to the backend Health endpoint. The backend service may be offline or starting up.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/health"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-destructive hover:underline shrink-0"
          >
            System Diagnostics <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      );
    }

    const checks = data.health.checks;
    const isUnhealthy = data.health.status.toLowerCase() === 'unhealthy';
    const isDegraded = data.health.status.toLowerCase() === 'degraded';
    const missingKeys = checks?.configuration?.missingKeys || [];
    const hasMissingConfig = missingKeys.length > 0;

    const unhealthyChecks: string[] = [];
    if (checks) {
      if (checks.api && checks.api.toLowerCase() !== 'healthy') unhealthyChecks.push(`API (${checks.api})`);
      if (checks.database && checks.database.toLowerCase() !== 'healthy') unhealthyChecks.push(`Database (${checks.database})`);
      if (checks.qdrant && checks.qdrant.toLowerCase() !== 'healthy') unhealthyChecks.push(`Qdrant (${checks.qdrant})`);
      if (checks.storage && checks.storage.toLowerCase() !== 'healthy') unhealthyChecks.push(`Storage (${checks.storage})`);
      if (checks.backgroundWorker && checks.backgroundWorker.toLowerCase() !== 'healthy') unhealthyChecks.push(`Worker (${checks.backgroundWorker})`);
      if (checks.configuration && checks.configuration.status.toLowerCase() !== 'healthy') unhealthyChecks.push(`Config (${checks.configuration.status})`);
    }

    if (isUnhealthy || isDegraded || unhealthyChecks.length > 0 || hasMissingConfig) {
      return (
        <div className="p-5 border border-yellow-500/30 bg-yellow-500/5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-2 bg-yellow-500/10 text-yellow-500 rounded-xl shrink-0 mt-0.5">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-heading text-sm font-semibold text-foreground">
                Operational Attention Required
              </h3>
              <p className="text-xs font-mono text-muted-foreground mt-0.5">
                {unhealthyChecks.length > 0 
                  ? `Degraded checks: ${unhealthyChecks.join(', ')}.` 
                  : 'One or more subsystem checks require operational review.'}
                {hasMissingConfig && ` Missing environment keys: ${missingKeys.join(', ')}.`}
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/health"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-yellow-500 hover:underline shrink-0"
          >
            Inspect Subsystems <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      );
    }

    return (
      <div className="p-4 border border-green-500/20 bg-green-500/5 rounded-2xl flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
          <p className="text-xs font-mono text-muted-foreground">
            <span className="font-semibold text-foreground">All monitored services operational.</span> API, PostgreSQL database, Qdrant vector retrieval, and background workers are operating normally.
          </p>
        </div>
        <Link
          href="/dashboard/health"
          className="text-xs font-mono text-green-500 hover:underline shrink-0 flex items-center gap-1"
        >
          Diagnostics <ArrowRight className="w-3 h-3" />
        </Link>
      </div>
    );
  };

  // Recent 5 documents sorted by uploadedAt descending
  const recentDocs = data.docs 
    ? [...data.docs].sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()).slice(0, 5)
    : [];

  // Recent 5 sessions sorted by createdAt descending
  const recentSessions = data.sessions
    ? [...data.sessions].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5)
    : [];

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-heading text-3xl font-bold tracking-tight">System Analytics</h1>
            {data.health?.version && (
              <span className="px-2.5 py-0.5 bg-muted text-muted-foreground text-xs font-mono border border-border rounded-md">
                v{data.health.version}
              </span>
            )}
          </div>
          <p className="text-xs font-mono text-muted-foreground mt-1">
            High-Level Operational Overview & Workspace Metrics
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          {data.lastUpdated && (
            <span className="text-[11px] font-mono text-muted-foreground hidden md:inline-block">
              Checked: {format(data.lastUpdated, 'HH:mm:ss')}
            </span>
          )}

          <button
            onClick={() => fetchAnalytics(true)}
            disabled={refreshing || initialLoading}
            className="flex items-center gap-2 px-3.5 py-2 bg-card hover:bg-muted border border-border text-foreground text-xs font-mono rounded-lg transition-colors shadow-sm disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            title="Refresh operational telemetry"
            aria-label="Refresh operational telemetry"
          >
            <RefreshCcw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-primary' : ''}`} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>

          <Link
            href="/dashboard/health"
            className="flex items-center gap-2 px-3.5 py-2 bg-primary/10 hover:bg-primary/20 border border-primary/30 text-primary text-xs font-mono rounded-lg transition-colors shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Activity className="w-3.5 h-3.5" />
            Detailed Diagnostics
          </Link>
        </div>
      </div>

      {/* Attention / Operational Status Banner */}
      {renderAttentionPanel()}

      {/* Top 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Overall Health */}
        <div className="p-5 border border-border/60 bg-card rounded-2xl shadow-sm flex flex-col justify-between space-y-4 hover:border-border transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Overall Health</span>
            <div className="p-2 bg-muted/60 rounded-xl">
              <ShieldCheck className="w-4 h-4 text-primary" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              {getStatusBadge(data.health?.status, data.healthError)}
            </div>
            <p className="text-xs font-mono text-muted-foreground mt-2">
              {data.healthError ? 'Backend API unreachable' : 'Core platform status'}
            </p>
          </div>
          <Link
            href="/dashboard/health"
            className="text-[11px] font-mono text-primary hover:underline inline-flex items-center gap-1 pt-1"
          >
            View Subsystems <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {/* Card 2: Documents */}
        <div className="p-5 border border-border/60 bg-card rounded-2xl shadow-sm flex flex-col justify-between space-y-4 hover:border-border transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Documents</span>
            <div className="p-2 bg-muted/60 rounded-xl">
              <FileText className="w-4 h-4 text-primary" />
            </div>
          </div>
          <div>
            <div className="font-heading text-2xl font-bold text-foreground">
              {initialLoading ? (
                <span className="inline-block w-8 h-6 bg-muted animate-pulse rounded" />
              ) : data.docsError ? (
                <span className="text-sm font-mono text-destructive">Unavailable</span>
              ) : (
                data.docs?.length ?? 0
              )}
            </div>
            <p className="text-xs font-mono text-muted-foreground mt-2">
              {data.docsError ? 'Failed to fetch document count' : 'Searchable knowledge files'}
            </p>
          </div>
          <Link
            href="/dashboard/documents"
            className="text-[11px] font-mono text-primary hover:underline inline-flex items-center gap-1 pt-1"
          >
            Manage Documents <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {/* Card 3: Active Sessions */}
        <div className="p-5 border border-border/60 bg-card rounded-2xl shadow-sm flex flex-col justify-between space-y-4 hover:border-border transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Sessions</span>
            <div className="p-2 bg-muted/60 rounded-xl">
              <MessageSquare className="w-4 h-4 text-primary" />
            </div>
          </div>
          <div>
            <div className="font-heading text-2xl font-bold text-foreground">
              {initialLoading ? (
                <span className="inline-block w-8 h-6 bg-muted animate-pulse rounded" />
              ) : data.sessionsError ? (
                <span className="text-sm font-mono text-destructive">Unavailable</span>
              ) : (
                data.sessions?.length ?? 0
              )}
            </div>
            <p className="text-xs font-mono text-muted-foreground mt-2">
              {data.sessionsError ? 'Failed to fetch session count' : 'Conversational RAG contexts'}
            </p>
          </div>
          <Link
            href="/dashboard/sessions"
            className="text-[11px] font-mono text-primary hover:underline inline-flex items-center gap-1 pt-1"
          >
            View Sessions <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {/* Card 4: API Latency */}
        <div className="p-5 border border-border/60 bg-card rounded-2xl shadow-sm flex flex-col justify-between space-y-4 hover:border-border transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">API Latency</span>
            <div className="p-2 bg-muted/60 rounded-xl">
              <Zap className="w-4 h-4 text-primary" />
            </div>
          </div>
          <div>
            <div className="font-heading text-2xl font-bold text-foreground">
              {initialLoading ? (
                <span className="inline-block w-12 h-6 bg-muted animate-pulse rounded" />
              ) : data.healthError || !data.health ? (
                <span className="text-sm font-mono text-destructive">Unavailable</span>
              ) : (
                `${data.health.latencyMs} ms`
              )}
            </div>
            <p className="text-xs font-mono text-muted-foreground mt-2">
              Health endpoint roundtrip
            </p>
          </div>
          <Link
            href="/dashboard/health"
            className="text-[11px] font-mono text-primary hover:underline inline-flex items-center gap-1 pt-1"
          >
            Health Metrics <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* System Status Overview (6 Monitored Services) */}
      <div className="border border-border/60 bg-card rounded-2xl p-6 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-heading text-lg font-bold text-foreground">Subsystem Status Overview</h2>
            <p className="text-xs font-mono text-muted-foreground mt-0.5">
              Live operational readiness reported by the backend infrastructure health check
            </p>
          </div>
          <Link
            href="/dashboard/health"
            className="text-xs font-mono text-primary hover:underline hidden sm:inline-flex items-center gap-1"
          >
            Full Diagnostic View <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Service 1: API */}
          <div className="p-4 border border-border/50 bg-background/50 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Server className="w-4 h-4 text-primary" />
                <span className="font-heading text-sm font-semibold">Backend API</span>
              </div>
              {getStatusBadge(data.health?.checks?.api, data.healthError)}
            </div>
            <p className="text-xs font-mono text-muted-foreground">
              Core HTTP endpoints and request routing
            </p>
          </div>

          {/* Service 2: PostgreSQL */}
          <div className="p-4 border border-border/50 bg-background/50 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-primary" />
                <span className="font-heading text-sm font-semibold">PostgreSQL</span>
              </div>
              {getStatusBadge(data.health?.checks?.database, data.healthError)}
            </div>
            <p className="text-xs font-mono text-muted-foreground">
              Relational metadata for sessions and documents
            </p>
          </div>

          {/* Service 3: Qdrant */}
          <div className="p-4 border border-border/50 bg-background/50 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-primary" />
                <span className="font-heading text-sm font-semibold">Qdrant</span>
              </div>
              {getStatusBadge(data.health?.checks?.qdrant, data.healthError)}
            </div>
            <p className="text-xs font-mono text-muted-foreground">
              Vector indexing and semantic similarity search
            </p>
          </div>

          {/* Service 4: Storage */}
          <div className="p-4 border border-border/50 bg-background/50 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-primary" />
                <span className="font-heading text-sm font-semibold">Storage</span>
              </div>
              {getStatusBadge(data.health?.checks?.storage, data.healthError)}
            </div>
            <p className="text-xs font-mono text-muted-foreground">
              Local document upload staging and file storage
            </p>
          </div>

          {/* Service 5: Background Worker */}
          <div className="p-4 border border-border/50 bg-background/50 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cog className="w-4 h-4 text-primary" />
                <span className="font-heading text-sm font-semibold">Background Worker</span>
              </div>
              {getStatusBadge(data.health?.checks?.backgroundWorker, data.healthError)}
            </div>
            <p className="text-xs font-mono text-muted-foreground">
              Asynchronous document chunking and embedding queue
            </p>
          </div>

          {/* Service 6: Configuration */}
          <div className="p-4 border border-border/50 bg-background/50 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-primary" />
                <span className="font-heading text-sm font-semibold">Configuration</span>
              </div>
              {getStatusBadge(data.health?.checks?.configuration?.status, data.healthError)}
            </div>
            <p className="text-xs font-mono text-muted-foreground">
              {data.health?.checks?.configuration?.missingKeys?.length
                ? `${data.health.checks.configuration.missingKeys.length} missing configuration keys`
                : 'All required API keys & connection strings loaded'}
            </p>
          </div>
        </div>
      </div>

      {/* Workspace Activity (2 Columns: Recent Documents & Recent Sessions) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Column 1: Recent Documents */}
        <div className="border border-border/60 bg-card rounded-2xl p-6 shadow-sm flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <FileText className="w-5 h-5 text-primary" />
                <h2 className="font-heading text-base font-bold text-foreground">Recent Documents</h2>
              </div>
              {data.docs && !data.docsError && (
                <span className="px-2 py-0.5 bg-muted text-muted-foreground text-xs font-mono rounded">
                  {data.docs.length} total
                </span>
              )}
            </div>

            {/* Content states */}
            {initialLoading ? (
              <div className="space-y-3 py-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-12 bg-muted/40 animate-pulse rounded-xl" />
                ))}
              </div>
            ) : data.docsError ? (
              <div className="p-6 border border-destructive/20 bg-destructive/5 rounded-xl text-center space-y-2">
                <AlertTriangle className="w-6 h-6 text-destructive mx-auto" />
                <p className="text-xs font-mono text-destructive">Failed to load documents list.</p>
                <button
                  onClick={() => fetchAnalytics(true)}
                  className="text-xs font-mono text-primary hover:underline"
                >
                  Retry
                </button>
              </div>
            ) : recentDocs.length === 0 ? (
              <div className="p-8 border border-dashed border-border rounded-xl text-center space-y-3">
                <FileText className="w-8 h-8 text-muted-foreground mx-auto opacity-50" />
                <p className="text-xs font-mono text-muted-foreground">No documents uploaded yet.</p>
                <button
                  onClick={() => router.push('/dashboard/upload')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary text-primary-foreground text-xs font-mono rounded-lg hover:bg-primary/90 transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Upload Document
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {recentDocs.map((doc) => (
                  <Link
                    key={doc.id}
                    href="/dashboard/documents"
                    className="flex items-center justify-between p-3 border border-border/40 hover:border-primary/40 bg-background/50 hover:bg-muted/40 rounded-xl transition-all group"
                  >
                    <div className="flex items-center gap-3 min-w-0 pr-2">
                      <div className="p-2 bg-primary/10 text-primary rounded-lg shrink-0 group-hover:scale-105 transition-transform">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-heading font-medium truncate text-foreground group-hover:text-primary transition-colors" title={doc.fileName}>
                          {doc.fileName}
                        </p>
                        <p className="text-[11px] font-mono text-muted-foreground">
                          {formatItemDate(doc.uploadedAt)}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-border pt-4 flex items-center justify-between">
            <Link
              href="/dashboard/documents"
              className="text-xs font-mono text-primary hover:underline inline-flex items-center gap-1"
            >
              Manage all documents <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              onClick={() => router.push('/dashboard/upload')}
              className="text-xs font-mono text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
            >
              <Upload className="w-3 h-3" /> Upload new
            </button>
          </div>
        </div>

        {/* Column 2: Recent Sessions */}
        <div className="border border-border/60 bg-card rounded-2xl p-6 shadow-sm flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <MessageSquare className="w-5 h-5 text-primary" />
                <h2 className="font-heading text-base font-bold text-foreground">Recent Chat Sessions</h2>
              </div>
              {data.sessions && !data.sessionsError && (
                <span className="px-2 py-0.5 bg-muted text-muted-foreground text-xs font-mono rounded">
                  {data.sessions.length} total
                </span>
              )}
            </div>

            {/* Content states */}
            {initialLoading ? (
              <div className="space-y-3 py-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-12 bg-muted/40 animate-pulse rounded-xl" />
                ))}
              </div>
            ) : data.sessionsError ? (
              <div className="p-6 border border-destructive/20 bg-destructive/5 rounded-xl text-center space-y-2">
                <AlertTriangle className="w-6 h-6 text-destructive mx-auto" />
                <p className="text-xs font-mono text-destructive">Failed to load sessions list.</p>
                <button
                  onClick={() => fetchAnalytics(true)}
                  className="text-xs font-mono text-primary hover:underline"
                >
                  Retry
                </button>
              </div>
            ) : recentSessions.length === 0 ? (
              <div className="p-8 border border-dashed border-border rounded-xl text-center space-y-3">
                <MessageSquare className="w-8 h-8 text-muted-foreground mx-auto opacity-50" />
                <p className="text-xs font-mono text-muted-foreground">No chat sessions started yet.</p>
                <button
                  onClick={() => router.push('/dashboard/chat')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary text-primary-foreground text-xs font-mono rounded-lg hover:bg-primary/90 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Start New Session
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {recentSessions.map((session) => (
                  <Link
                    key={session.id}
                    href={`/dashboard/chat/${session.id}`}
                    className="flex items-center justify-between p-3 border border-border/40 hover:border-primary/40 bg-background/50 hover:bg-muted/40 rounded-xl transition-all group"
                  >
                    <div className="flex items-center gap-3 min-w-0 pr-2">
                      <div className="p-2 bg-primary/10 text-primary rounded-lg shrink-0 group-hover:scale-105 transition-transform">
                        <MessageSquare className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-heading font-medium truncate text-foreground group-hover:text-primary transition-colors">
                          {session.title || 'Untitled Chat'}
                        </p>
                        <p className="text-[11px] font-mono text-muted-foreground">
                          {formatItemDate(session.createdAt)}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-border pt-4 flex items-center justify-between">
            <Link
              href="/dashboard/sessions"
              className="text-xs font-mono text-primary hover:underline inline-flex items-center gap-1"
            >
              View all sessions <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              onClick={() => router.push('/dashboard/chat')}
              className="text-xs font-mono text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
            >
              <Plus className="w-3 h-3" /> New chat
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
