'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import Link from 'next/link';
import { GITHUB_REPOSITORY_URL } from '@/lib/constants';
import { DocentraMark } from '@/components/brand/DocentraLogo';

const faqs = [
  { q: "Do you store my documents permanently?", a: "Documents are stored securely in isolated namespaces. You retain full control and can delete your workspace or individual documents at any time." },
  { q: "Is the LLM trained on my data?", a: "No. We use stateless inference endpoints via Groq. Your data is strictly used for contextual grounding during a session and is never used to fine-tune foundational models." },
  { q: "How fast is the Time-to-First-Token?", a: "By leveraging Jina's optimized embedding models and Groq's Llama 3 endpoints, typical TTFT is under 800ms." },
  { q: "Can I deploy this on-premise?", a: "Yes. The entire .NET 8 backend and Next.js frontend can be containerized and deployed within your own VPC or bare-metal servers." }
];

export default function FAQAndFooter() {
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  return (
    <>
      <section className="py-24 bg-card border-t border-border relative z-10">
        <div className="container mx-auto px-4 max-w-3xl">
          <h2 className="font-heading text-4xl font-bold mb-12 text-center">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div key={i} className="border border-border/50 bg-background overflow-hidden rounded-2xl shadow-sm">
                <button 
                  id={`faq-btn-${i}`}
                  aria-expanded={openIdx === i}
                  aria-controls={`faq-answer-${i}`}
                  className="w-full p-6 text-left flex items-center justify-between font-heading text-lg font-bold hover:text-primary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
                  onClick={() => setOpenIdx(openIdx === i ? null : i)}
                >
                  <span>{faq.q}</span>
                  {openIdx === i ? <Minus className="w-5 h-5 text-primary shrink-0 ml-4" /> : <Plus className="w-5 h-5 text-muted-foreground shrink-0 ml-4" />}
                </button>
                {openIdx === i && (
                  <motion.div 
                    id={`faq-answer-${i}`}
                    role="region"
                    aria-labelledby={`faq-btn-${i}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    className="px-6 pb-6 text-muted-foreground font-sans leading-relaxed"
                  >
                    {faq.a}
                  </motion.div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-background border-t border-border py-12 relative z-10">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-6">
          <Link href="/" className="flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm px-1 py-0.5" aria-label="Docentra Home">
            <DocentraMark className="w-6 h-6 shrink-0" ariaHidden={true} />
            <span className="font-heading font-bold tracking-tight text-foreground text-lg">Docentra</span>
          </Link>
          <p className="text-sm text-muted-foreground font-mono">© {new Date().getFullYear()} Docentra Enterprise. All rights reserved.</p>
          <div className="flex gap-6 text-sm font-mono text-muted-foreground">
            <Link href={GITHUB_REPOSITORY_URL} target="_blank" className="hover:text-primary transition-colors">Source Code</Link>
            <Link href="#" className="hover:text-primary transition-colors pointer-events-none opacity-50">Privacy</Link>
            <Link href="#" className="hover:text-primary transition-colors pointer-events-none opacity-50">Terms</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
