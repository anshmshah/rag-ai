'use client';

import { useEffect, useState, useRef, Suspense } from 'react';
import { Activity, Database, FileText, MessageSquare, Zap, Upload, Loader2, AlertCircle, Sparkles } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { DocumentService } from '@/services/DocumentService';
import { SessionService } from '@/services/SessionService';
import { HealthService, HealthResponse } from '@/services/HealthService';
import { Document, ChatSession } from '@/types/backend';
import { useGuidedDemoStore } from '@/stores/guidedDemoStore';
import DocentraLoader from '@/components/ui/DocentraLoader';
import toast from 'react-hot-toast';

function DashboardOverview() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const intent = searchParams.get('intent');
  const hasHandledIntent = useRef(false);
  
  const [docs, setDocs] = useState<Document[]>([]);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const {
    isInitializing: isInitializingDemo,
    initializeAndStartGuidedDemo,
    isGuidedDemoActive,
  } = useGuidedDemoStore();

  const fetchDashboardData = async () => {
    try {
      const [fetchedDocs, fetchedSessions, fetchedHealth] = await Promise.all([
        DocumentService.getDocuments(),
        SessionService.getSessions(),
        HealthService.checkHealth().catch(() => null)
      ]);
      setDocs(fetchedDocs || []);
      setSessions(fetchedSessions || []);
      setHealth(fetchedHealth);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError('Failed to load dashboard data. Ensure backend is running.');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleStartGuidedDemo = async () => {
    toast.loading('Preparing demo knowledge base...', { id: 'demo-init' });
    const result = await initializeAndStartGuidedDemo();
    if (result.success) {
      toast.success('Guided Demo is ready!', { id: 'demo-init' });
      // Invalidate and refresh local documents so newly seeded document appears immediately
      const freshDocs = await DocumentService.getDocuments();
      setDocs(freshDocs || []);
    } else {
      toast.error(result.error || 'Failed to start Guided Demo.', { id: 'demo-init' });
    }
  };

  // Automatically start or activate guided demo if navigating with ?intent=guided-demo
  useEffect(() => {
    if (intent === 'guided-demo' && !hasHandledIntent.current) {
      hasHandledIntent.current = true;
      if (typeof window !== 'undefined') {
        window.history.replaceState({}, '', '/dashboard');
      }
      if (!isGuidedDemoActive) {
        handleStartGuidedDemo();
      }
    }
  }, [intent, isGuidedDemoActive]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <AlertCircle className="w-12 h-12 text-destructive" />
        <p className="text-destructive font-mono">{error}</p>
        <button
          onClick={() => {
            setLoading(true);
            setError(null);
            fetchDashboardData();
          }}
          className="px-4 py-2 bg-primary text-primary-foreground font-mono text-sm rounded-lg hover:bg-primary/90 transition-colors"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  const sortedDocs = [...docs].sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
  const recentDocs = sortedDocs.slice(0, 3);

  // Empty Workspace Hero View
  if (docs.length === 0) {
    return (
      <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in zoom-in-95 duration-500">
        <div className="text-center space-y-4 pt-8 sm:pt-12">
          <div className="w-20 h-20 bg-primary/10 mx-auto flex items-center justify-center rounded-2xl mb-6 ring-8 ring-primary/5">
            <Database className="w-10 h-10 text-primary" />
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight">
            Welcome to Docentra
          </h1>
          <p className="text-muted-foreground font-mono text-base sm:text-lg max-w-2xl mx-auto">
            Your workspace is currently empty. Explore our end-to-end RAG architecture through an interactive Guided Demo, or upload your own enterprise PDF documents.
          </p>
        </div>

        {isInitializingDemo ? (
          <div className="p-12 border border-primary/30 bg-card rounded-2xl shadow-xl flex flex-col items-center text-center space-y-4 animate-in fade-in duration-300">
            <div className="relative">
              <Loader2 className="w-12 h-12 text-primary animate-spin" />
              <Sparkles className="w-5 h-5 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
            </div>
            <h3 className="font-heading text-xl font-bold text-foreground">
              Preparing Demo Knowledge Base...
            </h3>
            <p className="text-muted-foreground font-mono text-sm max-w-md">
              Docentra is preparing sample knowledge, indexing searchable document data, and preparing example questions for you.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 pt-4 sm:pt-8">
            <button 
              onClick={handleStartGuidedDemo}
              disabled={isInitializingDemo}
              className="flex flex-col items-center justify-center p-8 sm:p-10 border border-primary/40 bg-card hover:border-primary hover:bg-primary/5 transition-all group text-center space-y-4 rounded-2xl shadow-md ring-1 ring-primary/10 relative overflow-hidden"
            >
              <div className="p-4 bg-primary/10 group-hover:bg-primary/20 rounded-2xl transition-colors">
                <Sparkles className="w-8 h-8 text-primary transition-transform group-hover:scale-110 duration-200" />
              </div>
              <div>
                <span className="inline-block px-2.5 py-0.5 bg-primary/20 text-primary text-[10px] font-mono uppercase font-bold tracking-wider rounded-full mb-2">
                  Recommended
                </span>
                <h3 className="font-heading text-2xl font-bold">Start Guided Demo</h3>
                <p className="text-muted-foreground font-mono text-xs sm:text-sm mt-2">
                  Instant interactive tour of document preview, ingestion chunking, and real RAG streaming.
                </p>
              </div>
            </button>

            <button 
              onClick={() => router.push('/dashboard/upload')}
              className="flex flex-col items-center justify-center p-8 sm:p-10 border border-border/50 bg-card hover:border-primary/50 hover:bg-muted/50 transition-all group text-center space-y-4 rounded-2xl shadow-sm"
            >
              <div className="p-4 bg-muted group-hover:bg-primary/10 rounded-2xl transition-colors">
                <Upload className="w-8 h-8 text-foreground group-hover:text-primary transition-colors" />
              </div>
              <div>
                <h3 className="font-heading text-2xl font-bold">Upload Documents</h3>
                <p className="text-muted-foreground font-mono text-xs sm:text-sm mt-2">
                  Ingest your own PDFs into Qdrant vector database and query your customized knowledge base.
                </p>
              </div>
            </button>
          </div>
        )}
      </div>
    );
  }

  // Dashboard Overview View (When documents exist)
  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold">System Overview</h1>
          <p className="text-xs font-mono text-muted-foreground mt-1">Enterprise RAG Infrastructure Status & Knowledge Analytics</p>
        </div>
        {!isGuidedDemoActive && (
          <button
            onClick={handleStartGuidedDemo}
            disabled={isInitializingDemo}
            className="flex items-center gap-2 px-4 py-2 bg-primary/10 hover:bg-primary/20 border border-primary/30 text-primary text-xs font-mono rounded-lg transition-colors shadow-sm self-start sm:self-auto"
          >
            {isInitializingDemo ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            Explore Guided Demo
          </button>
        )}
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Documents", value: docs.length.toString(), icon: FileText, color: "text-primary" },
          { label: "Active Sessions", value: sessions.length.toString(), icon: MessageSquare, color: "text-foreground" },
          { label: "System Status", value: health?.status || "Unknown", icon: Database, color: health?.status === 'Healthy' ? "text-green-500" : "text-destructive" },
          { label: "Avg Response (TTFT)", value: health?.latencyMs ? `${health.latencyMs}ms` : '--', icon: Zap, color: "text-primary" },
        ].map(stat => (
          <div key={stat.label} className="p-6 border border-border/50 bg-card flex flex-col gap-4 rounded-2xl shadow-sm">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="font-mono text-xs uppercase tracking-wider">{stat.label}</span>
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
            </div>
            <div className="font-heading text-4xl font-bold">{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity */}
        <div className="lg:col-span-2 border border-border/50 bg-card rounded-2xl shadow-sm overflow-hidden">
          <div className="p-6 border-b border-border">
            <h2 className="font-heading text-lg font-bold">Recent Activity Stream</h2>
          </div>
          <div className="p-6 space-y-6">
            {recentDocs.length === 0 ? (
              <p className="text-muted-foreground font-mono text-sm">No recent document activity.</p>
            ) : (
              recentDocs.map(doc => (
                <div key={doc.id} className="flex gap-4">
                  <div className="mt-1 w-2 h-2 bg-primary rounded-full shrink-0" />
                  <div>
                    <p className="text-sm">Indexed <span className="font-mono text-primary font-medium">{doc.fileName}</span> into Qdrant successfully.</p>
                    <p className="text-xs text-muted-foreground font-mono mt-1">
                      {new Date(doc.uploadedAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="border border-border/50 bg-card rounded-2xl shadow-sm overflow-hidden">
          <div className="p-6 border-b border-border">
            <h2 className="font-heading text-lg font-bold">Quick Actions</h2>
          </div>
          <div className="p-4 flex flex-col gap-2">
            <button 
              onClick={handleStartGuidedDemo} 
              disabled={isInitializingDemo}
              className="flex items-center gap-3 p-4 border border-transparent hover:border-primary/30 hover:bg-primary/5 transition-colors text-sm font-mono text-left rounded-lg group"
            >
              <Sparkles className="w-4 h-4 text-primary group-hover:scale-110 transition-transform" /> 
              <span>Explore Guided Demo</span>
            </button>
            <button onClick={() => router.push('/dashboard/upload')} className="flex items-center gap-3 p-4 border border-transparent hover:border-border hover:bg-muted transition-colors text-sm font-mono text-left rounded-lg">
              <Upload className="w-4 h-4 text-primary" /> Ingest New Document
            </button>
            <button onClick={() => router.push('/dashboard/chat')} className="flex items-center gap-3 p-4 border border-transparent hover:border-border hover:bg-muted transition-colors text-sm font-mono text-left rounded-lg">
              <MessageSquare className="w-4 h-4 text-primary" /> Start RAG Session
            </button>
            <button onClick={() => router.push('/dashboard/health')} className="flex items-center gap-3 p-4 border border-transparent hover:border-border hover:bg-muted transition-colors text-sm font-mono text-left rounded-lg">
              <Activity className="w-4 h-4 text-primary" /> View System Health
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardOverviewPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-[50vh]">
        <DocentraLoader compact statusText="Loading dashboard…" />
      </div>
    }>
      <DashboardOverview />
    </Suspense>
  );
}
