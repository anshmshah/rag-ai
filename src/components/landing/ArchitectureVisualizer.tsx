'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { architectureFacts } from '@/config/architecture';
import ArchitectureExplorerModal from './ArchitectureExplorerModal';
import { ArrowRight } from 'lucide-react';

export default function ArchitectureVisualizer() {
  const [modalOpen, setModalOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<'ingestion'|'storage'|'generation'>('ingestion');
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const router = useRouter();
  const pathname = usePathname();

  // Route change safety
  useEffect(() => {
    setModalOpen(false);
  }, [pathname]);

  // popstate handler for Browser Back
  useEffect(() => {
    const handlePopState = () => {
      if (modalOpen) {
        setModalOpen(false);
        lastTriggerRef.current?.focus();
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [modalOpen]);

  const openExplorer = (section: 'ingestion'|'storage'|'generation') => {
    lastTriggerRef.current = cardRefs.current[section] || null;
    setActiveSection(section);
    setModalOpen(true);
    window.history.pushState({ architectureExplorer: true }, "");
  };

  const closeExplorer = () => {
    if (window.history.state?.architectureExplorer) {
      window.history.back();
    } else {
      setModalOpen(false);
      lastTriggerRef.current?.focus();
    }
  };

  const navigateToDeepDive = (section: string) => {
    const url = `/architecture?section=${section}`;
    setModalOpen(false);
    if (window.history.state?.architectureExplorer) {
      router.replace(url);
    } else {
      router.push(url);
    }
  };

  const sections = [
    { id: 'ingestion' as const, data: architectureFacts.ingestion },
    { id: 'storage' as const, data: architectureFacts.storage },
    { id: 'generation' as const, data: architectureFacts.generation }
  ];

  return (
    <section id="architecture" className="py-24 bg-background relative z-10 border-t border-border">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="font-heading text-4xl font-bold mb-4">High-Velocity RAG Architecture</h2>
          <p className="text-muted-foreground font-mono">From raw document to grounded AI answer in milliseconds.</p>
        </div>

        <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-6 items-stretch justify-between relative">
          
          {/* Animated Connecting Line */}
          <div className="absolute top-1/2 left-0 w-full h-[1px] bg-border hidden md:block -z-10" />
          <motion.div 
            className="absolute top-1/2 left-0 h-[2px] bg-primary hidden md:block -z-10"
            initial={{ width: "0%" }}
            whileInView={{ width: "100%" }}
            transition={{ duration: 2, ease: "easeInOut", repeat: Infinity, repeatType: 'loop', repeatDelay: 1 }}
            viewport={{ once: true }}
          />

          {sections.map((section, idx) => (
            <motion.div 
              key={section.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.2 }}
              viewport={{ once: true }}
              className="flex-1 flex flex-col"
            >
              <button 
                ref={el => { cardRefs.current[section.id] = el; }}
                onClick={() => openExplorer(section.id)}
                className="flex-1 text-left flex flex-col border border-border/50 bg-card p-6 md:p-8 relative overflow-hidden group hover:border-primary/50 hover:ring-1 hover:ring-primary/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background transition-all rounded-2xl shadow-sm cursor-pointer"
              >
                <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                <h3 className="font-heading text-2xl font-bold mb-3 text-primary group-hover:translate-x-1 transition-transform">
                  {idx + 1}. {section.data.title}
                </h3>
                <p className="text-muted-foreground text-sm mb-6 flex-1">
                  {section.data.description}
                </p>
                
                <div className="flex items-center text-sm font-bold font-heading text-foreground group-hover:text-primary transition-colors mt-auto">
                  Explore {section.data.title} <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            </motion.div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {modalOpen && (
          <ArchitectureExplorerModal 
            isOpen={modalOpen} 
            onClose={closeExplorer} 
            onNavigateDeepDive={navigateToDeepDive}
            initialSection={activeSection} 
          />
        )}
      </AnimatePresence>
    </section>
  );
}
