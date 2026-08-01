'use client';

import { useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { architectureFacts } from '@/config/architecture';
import { ArrowRight, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { useAuthStore } from '@/stores/authStore';
import { motion } from 'framer-motion';
import LandingNavbar from '@/components/landing/LandingNavbar';

function ArchitectureDeepDive() {
  const searchParams = useSearchParams();
  const section = searchParams.get('section');
  const { isAuthenticated } = useAuthStore();

  // Scroll to section on mount if query param is present
  useEffect(() => {
    if (section) {
      const el = document.getElementById(section);
      if (el) {
        // slight delay to allow rendering
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
      }
    }
  }, [section]);

  const orderedSections = [
    { id: 'ingestion', data: architectureFacts.ingestion, items: architectureFacts.ingestion.steps },
    { id: 'storage', data: architectureFacts.storage, items: architectureFacts.storage.systems },
    { id: 'generation', data: architectureFacts.generation, items: architectureFacts.generation.steps }
  ];

  return (
    <>
      <LandingNavbar />
      <div className="min-h-screen bg-background pt-32 pb-16">
        
        {/* Back Link */}
        <div className="container mx-auto px-4 max-w-4xl mb-8">
          <Link href="/#architecture" className="inline-flex items-center text-sm font-mono text-muted-foreground hover:text-primary transition-colors">
            &larr; Back to Overview
          </Link>
        </div>

        {/* Hero */}
        <section className="container mx-auto px-4 max-w-4xl text-center mb-24">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-bold mb-6 tracking-tight">
            How Docentra Turns Documents Into <span className="text-primary">Grounded AI Answers</span>
          </h1>
          <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto mb-12">
            A high-performance pipeline combining hybrid vector search, deterministic reranking, and local SSE streaming.
          </p>
          <div className="animate-bounce">
            <ChevronDown className="w-8 h-8 text-muted-foreground mx-auto" />
          </div>
        </section>

      {/* System Overview (Diagram) */}
      <section className="container mx-auto px-4 max-w-5xl mb-32">
        <div className="bg-card border border-border rounded-2xl p-6 sm:p-10 text-center relative overflow-hidden">
           <div className="absolute inset-0 bg-grid-white/5 bg-[size:20px_20px]" />
           <h2 className="text-2xl font-heading font-bold mb-8 relative">System Pipeline</h2>
           <div className="flex flex-col md:flex-row items-center justify-between gap-4 relative">
             <div className="p-4 bg-background border border-border rounded-xl font-mono text-sm shadow-sm z-10 w-full md:w-auto">Document</div>
             <ArrowRight className="text-primary hidden md:block w-5 h-5 shrink-0" />
             <div className="h-6 w-px bg-primary md:hidden" />
             <div className="p-4 bg-background border border-border rounded-xl font-mono text-sm shadow-sm z-10 w-full md:w-auto">Ingestion</div>
             <ArrowRight className="text-primary hidden md:block w-5 h-5 shrink-0" />
             <div className="h-6 w-px bg-primary md:hidden" />
             <div className="p-4 bg-primary/10 border border-primary/30 text-primary rounded-xl font-mono text-sm font-bold shadow-sm z-10 w-full md:w-auto">Storage</div>
             <ArrowRight className="text-primary hidden md:block w-5 h-5 shrink-0" />
             <div className="h-6 w-px bg-primary md:hidden" />
             <div className="p-4 bg-background border border-border rounded-xl font-mono text-sm shadow-sm z-10 w-full md:w-auto">Retrieval & Rerank</div>
             <ArrowRight className="text-primary hidden md:block w-5 h-5 shrink-0" />
             <div className="h-6 w-px bg-primary md:hidden" />
             <div className="p-4 bg-background border border-border rounded-xl font-mono text-sm shadow-sm z-10 w-full md:w-auto">LLM Streaming</div>
           </div>
        </div>
      </section>

      {/* Detailed Sections */}
      {orderedSections.map((sec, secIdx) => (
        <section key={sec.id} id={sec.id} className="container mx-auto px-4 max-w-5xl mb-32 scroll-mt-24">
          <div className="flex flex-col lg:flex-row gap-12 lg:gap-20">
            <div className="lg:w-1/3">
              <div className="sticky top-32">
                <h2 className="text-3xl font-heading font-bold text-primary mb-4 capitalize">
                  {secIdx + 1}. {sec.data.title}
                </h2>
                <p className="text-lg text-muted-foreground">
                  {sec.data.description}
                </p>
              </div>
            </div>

            <div className="lg:w-2/3 space-y-8">
              {sec.items.map((item, idx) => (
                <motion.div 
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-card border border-border rounded-xl p-6 sm:p-8 hover:border-primary/30 transition-colors"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-primary/10 text-primary rounded-lg flex items-center justify-center shrink-0">
                      <item.icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold font-heading">{item.title}</h3>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">
                    {item.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      ))}

      {/* Try It Yourself */}
      <section className="container mx-auto px-4 max-w-3xl text-center py-16">
         <h2 className="text-3xl font-heading font-bold mb-6">Experience the Pipeline</h2>
         <p className="text-muted-foreground mb-8 text-lg">Upload your own documents and see the retrieval-augmented generation engine in action.</p>
         {isAuthenticated ? (
           <Link href="/dashboard?intent=guided-demo" className="inline-flex items-center justify-center h-12 px-8 font-bold font-heading rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm">
             Launch Guided Demo
           </Link>
         ) : (
           <Link href="/register?intent=guided-demo" className="inline-flex items-center justify-center h-12 px-8 font-bold font-heading rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm">
             Try Demo
           </Link>
         )}
      </section>

      </div>
    </>
  );
}

export default function ArchitecturePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center">Loading architecture...</div>}>
      <ArchitectureDeepDive />
    </Suspense>
  );
}
