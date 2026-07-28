'use client';

import { useEffect, useState } from 'react';
import { Activity, Database, FileText, MessageSquare, Zap, Upload, Loader2, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { DocumentService } from '@/services/DocumentService';
import { SessionService } from '@/services/SessionService';
import { HealthService, HealthResponse } from '@/services/HealthService';
import { Document, ChatSession } from '@/types/backend';

export default function DashboardOverview() {
  const router = useRouter();
  
  const [docs, setDocs] = useState<Document[]>([]);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-3xl font-bold">System Overview</h1>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Documents", value: docs.length.toString(), icon: FileText, color: "text-primary" },
          { label: "Active Sessions", value: sessions.length.toString(), icon: MessageSquare, color: "text-foreground" },
          { label: "Vector DB Status", value: health?.status === 'Healthy' ? "Optimal" : (health?.components?.vectorDb || "Unknown"), icon: Database, color: health?.status === 'Healthy' ? "text-green-500" : "text-destructive" },
          { label: "Avg Response (TTFT)", value: health?.latencyMs ? `${health.latencyMs}ms` : '--', icon: Zap, color: "text-primary" },
        ].map(stat => (
          <div key={stat.label} className="p-6 border border-border bg-card flex flex-col gap-4">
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
        <div className="lg:col-span-2 border border-border bg-card">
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
        <div className="border border-border bg-card">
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
            <button onClick={() => router.push('/dashboard/analytics')} className="flex items-center gap-3 p-4 border border-transparent hover:border-border hover:bg-muted transition-colors text-sm font-mono text-left">
              <Activity className="w-4 h-4 text-primary" /> View Analytics
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
