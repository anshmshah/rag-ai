'use client';

import { useEffect, useState } from 'react';
import { Activity, Database, FileText, MessageSquare, Zap, Upload, Loader2, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { DocumentService } from '@/services/DocumentService';
import { SessionService } from '@/services/SessionService';
import { HealthService, HealthResponse } from '@/services/HealthService';
import { Document, ChatSession, DemoInitResponse } from '@/types/backend';
import { DemoService } from '@/services/DemoService';
import toast from 'react-hot-toast';

export default function DashboardOverview() {
  const router = useRouter();
  
  const [docs, setDocs] = useState<Document[]>([]);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Demo state
  const [isInitializingDemo, setIsInitializingDemo] = useState(false);
  const [demoResponse, setDemoResponse] = useState<DemoInitResponse | null>(null);

  useEffect(() => {
    Promise.all([
      DocumentService.getDocuments(),
      SessionService.getSessions(),
      HealthService.checkHealth().catch(() => null)
    ]).then(([fetchedDocs, fetchedSessions, fetchedHealth]) => {
      setDocs(fetchedDocs || []);
      setSessions(fetchedSessions || []);
      setHealth(fetchedHealth);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setError('Failed to load dashboard data. Ensure backend is running.');
      setLoading(false);
    });
  }, []);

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
      </div>
    );
  }

  const sortedDocs = [...docs].sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
  const recentDocs = sortedDocs.slice(0, 3);

  const handleInitDemo = async () => {
    setIsInitializingDemo(true);
    try {
      toast.loading('Initializing Demo Knowledge Base...', { id: 'demo' });
      const res = await DemoService.initializeDemo();
      setDemoResponse(res);
      toast.success('Demo initialized successfully!', { id: 'demo' });
      // Reload docs
      const newDocs = await DocumentService.getDocuments();
      setDocs(newDocs || []);
    } catch (err: any) {
      toast.error(err.message || 'Failed to initialize demo.', { id: 'demo' });
    } finally {
      setIsInitializingDemo(false);
    }
  };

  const handleDemoQuestionClick = async (question: string) => {
    try {
      // Create a session implicitly and redirect
      const newSession = await SessionService.createSession(question);
      router.push(`/dashboard/chat/${newSession.id}?q=${encodeURIComponent(question)}`);
    } catch (err) {
      toast.error('Failed to start chat session.');
    }
  };

  if (docs.length === 0 && !demoResponse) {
    return (
      <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in zoom-in-95 duration-500">
        <div className="text-center space-y-4 pt-12">
          <div className="w-20 h-20 bg-primary/10 mx-auto flex items-center justify-center rounded-full mb-6 ring-8 ring-primary/5">
            <Database className="w-10 h-10 text-primary" />
          </div>
          <h1 className="font-heading text-4xl font-bold tracking-tight">Empty Workspace</h1>
          <p className="text-muted-foreground font-mono text-lg max-w-2xl mx-auto">
            Your vector database is empty. You can either upload your own documents or bootstrap the workspace with a pre-configured demo knowledge base.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8">
          <button 
            onClick={() => router.push('/dashboard/upload')}
            className="flex flex-col items-center justify-center p-12 border border-border/50 bg-card hover:border-primary/50 hover:bg-muted/50 transition-all group text-center space-y-4 rounded-2xl shadow-sm"
          >
            <div className="p-4 bg-muted group-hover:bg-primary/10 rounded-full transition-colors">
              <Upload className="w-8 h-8 text-foreground group-hover:text-primary transition-colors" />
            </div>
            <div>
              <h3 className="font-heading text-2xl font-bold">Upload Documents</h3>
              <p className="text-muted-foreground font-mono text-sm mt-2">Bring your own PDFs and build a custom knowledge base.</p>
            </div>
          </button>

          <button 
            onClick={handleInitDemo}
            disabled={isInitializingDemo}
            className="flex flex-col items-center justify-center p-12 border border-border/50 bg-card hover:border-primary/50 hover:bg-muted/50 transition-all group text-center space-y-4 disabled:opacity-50 disabled:pointer-events-none rounded-2xl shadow-sm"
          >
            <div className="p-4 bg-muted group-hover:bg-primary/10 rounded-full transition-colors relative">
              {isInitializingDemo ? (
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
              ) : (
                <Zap className="w-8 h-8 text-foreground group-hover:text-primary transition-colors" />
              )}
            </div>
            <div>
              <h3 className="font-heading text-2xl font-bold">Try Demo</h3>
              <p className="text-muted-foreground font-mono text-sm mt-2">Instantly populate the workspace with sample Enterprise AI documents.</p>
            </div>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-3xl font-bold">System Overview</h1>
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
                  <div className="mt-1 w-2 h-2 bg-primary shrink-0" />
                  <div>
                    <p className="text-sm">Indexed <span className="font-mono text-primary">{doc.fileName}</span> into Qdrant successfully.</p>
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
            <button onClick={() => router.push('/dashboard/upload')} className="flex items-center gap-3 p-4 border border-transparent hover:border-border hover:bg-muted transition-colors text-sm font-mono text-left">
              <Upload className="w-4 h-4 text-primary" /> Ingest New Document
            </button>
            <button onClick={() => router.push('/dashboard/chat')} className="flex items-center gap-3 p-4 border border-transparent hover:border-border hover:bg-muted transition-colors text-sm font-mono text-left">
              <MessageSquare className="w-4 h-4 text-primary" /> Start RAG Session
            </button>
            <button onClick={() => router.push('/dashboard/health')} className="flex items-center gap-3 p-4 border border-transparent hover:border-border hover:bg-muted transition-colors text-sm font-mono text-left">
              <Activity className="w-4 h-4 text-primary" /> View System Health
            </button>
          </div>
        </div>
      </div>

      {/* Suggested Questions if Demo was just initialized */}
      {demoResponse && demoResponse.suggestedQuestions.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-card border border-border/50 shadow-2xl max-w-2xl w-full p-8 space-y-6 animate-in zoom-in-95 duration-500 rounded-2xl">
            <div className="flex items-center gap-4 border-b border-border/50 pb-4">
              <div className="p-3 bg-green-500/10 text-green-500 rounded-full">
                <Zap className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-heading text-2xl font-bold">Demo Ready!</h3>
                <p className="text-muted-foreground font-mono text-sm">We've indexed {demoResponse.uploaded + demoResponse.skipped} documents.</p>
              </div>
            </div>
            <p className="font-mono text-sm">Start exploring your new knowledge base by asking one of these questions:</p>
            <div className="flex flex-wrap gap-3">
              {demoResponse.suggestedQuestions.map((q, i) => (
                <button
                  key={i}
                  onClick={() => handleDemoQuestionClick(q)}
                  className="px-4 py-2 border border-border/50 bg-muted hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all text-sm font-mono text-left rounded-lg"
                >
                  {q}
                </button>
              ))}
            </div>
            <div className="flex justify-end pt-4 border-t border-border/50">
              <button 
                onClick={() => setDemoResponse(null)}
                className="px-6 py-2 border border-border/50 hover:bg-muted transition-colors text-sm font-mono rounded-lg"
              >
                Go to Dashboard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
