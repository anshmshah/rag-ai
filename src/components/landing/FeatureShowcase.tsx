'use client';

import { Shield, Zap, Layers, Lock, Cpu, Server } from 'lucide-react';
import { motion } from 'framer-motion';

const features = [
  { icon: Shield, title: 'Multi-Tenant Isolation', desc: 'Cryptographically separated vector namespaces ensure strict data privacy.' },
  { icon: Zap, title: 'Sub-Second Inference', desc: 'Powered by Groq LPUs for instantaneous streaming generation.' },
  { icon: Layers, title: 'Advanced Reranking', desc: 'Jina Reranker applied post-retrieval eliminates the "lost in the middle" phenomenon.' },
  { icon: Server, title: '.NET 8 Core', desc: 'High-performance async I/O capable of handling massive concurrency.' },
  { icon: Cpu, title: 'Headless Frontend', desc: 'Decoupled Next.js 15 App Router interacting strictly via typed REST & SSE.' },
  { icon: Lock, title: 'Stateless JWT Auth', desc: 'Secure, scalable authentication mapped to isolated vector indexes.' }
];

export default function FeatureShowcase() {
  return (
    <section id="features" className="py-24 bg-card border-t border-border relative z-10">
      <div className="container mx-auto px-4">
        <div className="mb-16 text-center">
          <h2 className="font-heading text-4xl font-bold mb-4">Enterprise Features</h2>
          <p className="text-muted-foreground font-mono">Built for production workloads.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {features.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="p-8 border border-border/50 bg-background hover:border-primary/50 transition-colors group rounded-2xl shadow-sm"
            >
              <f.icon className="w-8 h-8 text-primary mb-6 group-hover:scale-110 transition-transform" />
              <h3 className="font-heading text-xl font-bold mb-3">{f.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
