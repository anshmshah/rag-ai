'use client';

import { useEffect, useState } from 'react';
import { HealthService, HealthResponse } from '@/services/HealthService';
import { Activity, CheckCircle, XCircle } from 'lucide-react';
import { motion } from 'framer-motion';

function SystemHealthWidget() {
  const [health, setHealth] = useState<HealthResponse | null>(null);

  useEffect(() => {
    HealthService.checkHealth()
      .then(setHealth)
      .catch(() => setHealth({
        status: 'Offline',
        version: 'Unknown',
        environment: 'Unknown',
        latencyMs: 0,
        components: {
          database: 'Unreachable',
          vectorDb: 'Unreachable',
          aiProvider: 'Unreachable'
        }
      }));
  }, []);

  if (!health) return null;

  const isOnline = health.status !== 'Offline';

  return (
    <div className="border border-border bg-card p-6 flex flex-col gap-4 font-mono text-xs w-full max-w-sm shadow-2xl">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <span className="flex items-center gap-2 font-bold text-foreground">
          <Activity className="w-4 h-4 text-primary" /> SYSTEM STATUS
        </span>
        {isOnline ? (
          <span className="text-green-500 flex items-center gap-1"><CheckCircle className="w-3 h-3" /> ONLINE</span>
        ) : (
          <span className="text-destructive flex items-center gap-1"><XCircle className="w-3 h-3" /> OFFLINE</span>
        )}
      </div>
      <div className="grid grid-cols-2 gap-y-3">
        <span className="text-muted-foreground">API Latency</span>
        <span className="text-right text-foreground">{isOnline ? `${health.latencyMs}ms` : '--'}</span>
        
        <span className="text-muted-foreground">Database</span>
        <span className="text-right text-foreground truncate">{health.components.database}</span>
        
        <span className="text-muted-foreground">Vector Store</span>
        <span className="text-right text-foreground truncate">{health.components.vectorDb}</span>
        
        <span className="text-muted-foreground">AI Engine</span>
        <span className="text-right text-foreground truncate">{health.components.aiProvider}</span>
      </div>
    </div>
  );
}

export default function TechStackSection() {
  return (
    <section className="py-24 bg-background border-t border-border relative z-10">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-16">
          <div className="flex-1">
            <h2 className="font-heading text-4xl font-bold mb-6">Production-Grade Infrastructure</h2>
            <p className="text-muted-foreground text-lg mb-8 leading-relaxed">
              We rely on a battle-tested stack to ensure strict data governance, sub-second latency, and fault-tolerant processing. 
              The backend leverages the highly scalable .NET 8 async pipeline mapped to Qdrant's vector engine.
            </p>
            <div className="flex flex-wrap gap-2">
              {['.NET 8', 'PostgreSQL', 'Qdrant', 'Groq', 'Jina AI', 'Next.js 15', 'Tailwind v4'].map(tech => (
                <span key={tech} className="px-3 py-1 border border-border bg-card text-sm font-mono">{tech}</span>
              ))}
            </div>
          </div>
          
          <motion.div 
            className="flex-1 flex justify-center lg:justify-end w-full"
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <SystemHealthWidget />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
