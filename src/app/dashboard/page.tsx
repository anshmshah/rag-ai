'use client';

import { Activity, Database, FileText, MessageSquare, Zap, Upload } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function DashboardOverview() {
  const router = useRouter();
  
  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-3xl font-bold">System Overview</h1>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Documents", value: "24", icon: FileText, color: "text-primary" },
          { label: "Active Sessions", value: "12", icon: MessageSquare, color: "text-foreground" },
          { label: "Vector DB Status", value: "Optimal", icon: Database, color: "text-green-500" },
          { label: "Avg Response (TTFT)", value: "240ms", icon: Zap, color: "text-primary" },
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
            {[1, 2, 3].map(i => (
              <div key={i} className="flex gap-4">
                <div className="mt-1 w-2 h-2 bg-primary" />
                <div>
                  <p className="text-sm">Indexed <span className="font-mono text-primary">Q3_Financial_Report_{i}.pdf</span> into Qdrant successfully.</p>
                  <p className="text-xs text-muted-foreground font-mono mt-1">{i * 2} hours ago</p>
                </div>
              </div>
            ))}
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
