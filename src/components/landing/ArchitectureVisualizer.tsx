'use client';

import { motion } from 'framer-motion';
import { FileText, Scissors, Binary, Database, Search, ArrowRightLeft, Cpu, MessageSquare } from 'lucide-react';

const pipeline = [
  { id: 'ingest', label: '1. Ingestion', items: [
    { icon: FileText, name: 'PDF Document' },
    { icon: Scissors, name: 'Semantic Chunking' },
    { icon: Binary, name: 'Jina Embeddings' }
  ]},
  { id: 'storage', label: '2. Storage', items: [
    { icon: Database, name: 'Qdrant Vector DB' }
  ]},
  { id: 'retrieval', label: '3. Generation', items: [
    { icon: Search, name: 'Vector Search' },
    { icon: ArrowRightLeft, name: 'Jina Reranker' },
    { icon: Cpu, name: 'Groq Llama 3' },
    { icon: MessageSquare, name: 'Streaming SSE' }
  ]}
];

export default function ArchitectureVisualizer() {
  return (
    <section id="architecture" className="py-24 bg-background relative z-10 border-t border-border">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="font-heading text-4xl font-bold mb-4">High-Velocity RAG Architecture</h2>
          <p className="text-muted-foreground font-mono">Sub-second Time-to-First-Token (TTFT) via optimized streaming pipelines.</p>
        </div>

        <div className="max-w-5xl mx-auto flex flex-col md:flex-row gap-8 items-stretch justify-between relative">
          
          {/* Animated Connecting Line */}
          <div className="absolute top-1/2 left-0 w-full h-[1px] bg-border hidden md:block -z-10" />
          <motion.div 
            className="absolute top-1/2 left-0 h-[2px] bg-primary hidden md:block -z-10"
            initial={{ width: "0%" }}
            whileInView={{ width: "100%" }}
            transition={{ duration: 2, ease: "easeInOut", repeat: Infinity, repeatType: 'loop', repeatDelay: 1 }}
            viewport={{ once: true }}
          />

          {pipeline.map((stage, idx) => (
            <motion.div 
              key={stage.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.2 }}
              viewport={{ once: true }}
              className="flex-1 border border-border/50 bg-card p-6 relative overflow-hidden group hover:border-primary/50 transition-colors rounded-2xl shadow-sm"
            >
              <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              <h3 className="font-heading text-xl font-bold mb-6 text-primary">{stage.label}</h3>
              
              <div className="space-y-4">
                {stage.items.map((item, i) => (
                  <div key={i} className="flex items-center gap-4 bg-background border border-border/30 p-3 rounded-lg">
                    <div className="w-8 h-8 bg-primary/10 flex items-center justify-center shrink-0">
                      <item.icon className="w-4 h-4 text-primary" />
                    </div>
                    <span className="font-mono text-sm">{item.name}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
