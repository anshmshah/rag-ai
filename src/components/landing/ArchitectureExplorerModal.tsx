'use client';

import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { X, ArrowRight } from 'lucide-react';
import { architectureFacts } from '@/config/architecture';

type SectionKey = 'ingestion' | 'storage' | 'generation';

interface ArchitectureExplorerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateDeepDive: (section: string) => void;
  initialSection?: SectionKey;
}

export default function ArchitectureExplorerModal({ 
  isOpen, 
  onClose,
  onNavigateDeepDive,
  initialSection = 'ingestion'
}: ArchitectureExplorerModalProps) {
  const shouldReduceMotion = useReducedMotion();
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [activeSection, setActiveSection] = useState<SectionKey>(initialSection);
  const [activeConceptId, setActiveConceptId] = useState<string>(
    initialSection === 'storage' 
      ? architectureFacts.storage.systems[0].id 
      : architectureFacts[initialSection].steps[0].id
  );

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      // Focus the close button when opened for keyboard accessibility
      setTimeout(() => {
        closeBtnRef.current?.focus();
      }, 50);
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen, initialSection]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!isOpen || !mounted) return null;

  const currentData = architectureFacts[activeSection];
  const items = activeSection === 'storage' ? architectureFacts.storage.systems : architectureFacts[activeSection].steps;
  const activeConcept = items.find(i => i.id === activeConceptId);

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 md:p-12">
      {/* Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-background/80 backdrop-blur-sm"
        aria-hidden="true"
      />

      {/* Dialog */}
      <motion.div 
        role="dialog"
        aria-modal="true"
        aria-labelledby="explorer-title"
        initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.95, y: shouldReduceMotion ? 0 : 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.95, y: shouldReduceMotion ? 0 : 20 }}
        className="relative w-full max-w-6xl max-h-[90vh] bg-card border border-border shadow-2xl rounded-2xl overflow-hidden flex flex-col focus:outline-none"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-border bg-sidebar shrink-0">
          <div>
            <h2 id="explorer-title" className="font-heading font-bold text-xl md:text-2xl text-foreground">
              Architecture Explorer
            </h2>
            <p className="text-sm text-muted-foreground font-mono mt-1 hidden sm:block">
              Interactive Deep-Dive
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <div className="hidden md:flex bg-background border border-border rounded-lg p-1">
              {(['ingestion', 'storage', 'generation'] as SectionKey[]).map(section => (
                <button
                  key={section}
                  onClick={() => {
                    setActiveSection(section);
                    setActiveConceptId(
                      section === 'storage' 
                        ? architectureFacts.storage.systems[0].id 
                        : architectureFacts[section].steps[0].id
                    );
                  }}
                  className={`px-3 py-1.5 text-sm font-bold font-heading rounded-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    activeSection === section 
                      ? 'bg-primary text-primary-foreground shadow-sm' 
                      : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
                  }`}
                >
                  {architectureFacts[section].title}
                </button>
              ))}
            </div>

            <button
              ref={closeBtnRef}
              onClick={onClose}
              className="p-2 rounded-full hover:bg-accent text-muted-foreground hover:text-foreground transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              aria-label="Close Explorer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mobile Tabs */}
        <div className="md:hidden flex border-b border-border bg-sidebar overflow-x-auto shrink-0">
          {(['ingestion', 'storage', 'generation'] as SectionKey[]).map(section => (
            <button
              key={section}
              onClick={() => {
                setActiveSection(section);
                setActiveConceptId(
                  section === 'storage' 
                    ? architectureFacts.storage.systems[0].id 
                    : architectureFacts[section].steps[0].id
                );
              }}
              className={`flex-1 py-3 px-4 text-sm font-bold font-heading whitespace-nowrap transition-colors ${
                activeSection === section 
                  ? 'border-b-2 border-primary text-primary' 
                  : 'text-muted-foreground border-b-2 border-transparent'
              }`}
            >
              {architectureFacts[section].title}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="flex flex-col md:flex-row flex-1 min-h-0 overflow-y-auto overflow-x-hidden md:overflow-hidden overscroll-contain">
          
          {/* Main Visualization Area */}
          <div className="flex-1 p-6 md:p-8 flex flex-col md:overflow-y-auto bg-background/50 overflow-x-hidden overscroll-contain">
            <div className="max-w-2xl mb-8">
              <h3 className="text-2xl font-heading font-bold text-primary mb-2">
                {currentData.title} Pipeline
              </h3>
              <p className="text-muted-foreground text-lg">
                {currentData.description}
              </p>
            </div>

            <div className="flex-1 flex flex-col">
              {/* Pipeline Nodes */}
              <div className="flex flex-col gap-3 md:gap-4 max-w-xl">
                <AnimatePresence mode="wait">
                  {items.map((item, idx) => (
                    <div key={`${activeSection}-${item.id}`} className="relative">
                      {/* Vertical Connector Line */}
                      {idx < items.length - 1 && activeSection !== 'storage' && (
                        <div className="absolute left-[2.25rem] top-[3.5rem] bottom-[-1rem] w-px bg-border z-0 hidden md:block" />
                      )}
                      
                      <motion.button 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05, duration: 0.2 }}
                        onClick={() => setActiveConceptId(item.id)}
                        className={`relative z-10 w-full flex items-center gap-4 p-4 rounded-xl border transition-all text-left group ${
                          activeConceptId === item.id 
                            ? 'bg-primary/10 border-primary ring-1 ring-primary/30 shadow-[0_0_15px_rgba(249,115,22,0.1)]' 
                            : 'bg-card/40 border-border/60 hover:border-border hover:bg-card/80'
                        }`}
                        aria-pressed={activeConceptId === item.id}
                      >
                        {/* Icon Container */}
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                          activeConceptId === item.id 
                            ? 'bg-primary text-primary-foreground shadow-sm' 
                            : 'bg-muted text-muted-foreground group-hover:text-foreground'
                        }`}>
                          <item.icon className="w-5 h-5" />
                        </div>
                        
                        {/* Title & Badge */}
                        <div className="flex-1 min-w-0 flex items-center justify-between">
                          <div>
                            {activeSection !== 'storage' && (
                              <div className="font-mono text-[10px] uppercase font-bold text-muted-foreground mb-0.5">
                                Step 0{idx + 1}
                              </div>
                            )}
                            <div className={`font-heading font-bold text-base truncate transition-colors ${
                              activeConceptId === item.id ? 'text-primary' : 'text-foreground'
                            }`}>
                              {item.title}
                            </div>
                          </div>
                          <ArrowRight className={`w-5 h-5 shrink-0 transition-all ${
                            activeConceptId === item.id 
                              ? 'text-primary translate-x-1 opacity-100' 
                              : 'text-muted-foreground/30 opacity-0 group-hover:opacity-100 group-hover:translate-x-0'
                          }`} />
                        </div>
                      </motion.button>
                    </div>
                  ))}
                </AnimatePresence>
              </div>

              {activeSection === 'storage' && (
                <div className="mt-8 text-center text-sm text-muted-foreground">
                  <p>Storage is split by responsibility. The vector database does not replace PostgreSQL.</p>
                </div>
              )}
            </div>
          </div>

          {/* Details Sidebar */}
          <div className="w-full md:w-[380px] lg:w-[420px] bg-sidebar border-t md:border-t-0 md:border-l border-border shrink-0 flex flex-col md:overflow-y-auto overflow-x-hidden overscroll-contain">
            {activeConcept && (
              <AnimatePresence mode="popLayout">
                <motion.div
                  key={activeConcept.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-6 md:p-8 flex flex-col h-full"
                >
                  <div className="w-12 h-12 bg-primary/20 text-primary rounded-xl flex items-center justify-center mb-6">
                    <activeConcept.icon className="w-6 h-6" />
                  </div>
                  <h4 className="text-2xl font-heading font-bold mb-4">{activeConcept.title}</h4>
                  <p className="text-muted-foreground leading-relaxed mb-6">
                    {activeConcept.description}
                  </p>

                  {/* Special Visualizations based on concept */}
                  {activeConcept.id === 'chunking' && (
                    <div className="bg-background border border-border rounded-lg p-4 font-mono text-xs mt-auto">
                      <div className="text-muted-foreground mb-2">Sentence Array:</div>
                      <div className="flex flex-wrap gap-1 mb-4">
                        {[1,2,3,4,5,6,7,8,9,10].map(n => (
                          <span key={n} className="w-6 h-6 flex items-center justify-center bg-accent rounded text-foreground">{n}</span>
                        ))}
                      </div>
                      <div className="text-muted-foreground mb-2">Chunk 1 (6 sentences):</div>
                      <div className="flex gap-1 mb-2">
                        {[1,2,3,4,5,6].map(n => (
                          <span key={n} className="w-6 h-6 flex items-center justify-center bg-primary/20 text-primary border border-primary/30 rounded">{n}</span>
                        ))}
                      </div>
                      <div className="text-muted-foreground mb-2">Chunk 2 (2 overlap):</div>
                      <div className="flex gap-1">
                         <div className="flex gap-1 mr-2 opacity-50 border-r border-border pr-2">
                          {[5,6].map(n => (
                            <span key={n} className="w-6 h-6 flex items-center justify-center bg-primary/20 text-primary border border-primary/30 rounded">{n}</span>
                          ))}
                        </div>
                        {[7,8,9,10].map(n => (
                          <span key={n} className="w-6 h-6 flex items-center justify-center bg-primary/20 text-primary border border-primary/30 rounded">{n}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeConcept.id === 'embedding' && (
                    <div className="bg-background border border-border rounded-lg p-4 font-mono text-[10px] mt-auto overflow-hidden">
                      <div className="text-primary mb-2 font-bold">jina-embeddings-v2-base-en</div>
                      <div className="text-muted-foreground break-all leading-tight">
                        [0.0142, -0.0712, 0.3341, -0.1983, 0.0512, 0.9912, -0.4215, 0.1124, 0.0831, -0.0193, 0.2210, -0.5512, 0.1412, -0.8812, 0.1132, ... 753 more items]
                      </div>
                    </div>
                  )}

                  {activeConcept.id === 'retrieval' && (
                    <div className="bg-background border border-border rounded-lg p-4 font-mono text-xs mt-auto space-y-2">
                       <div className="flex justify-between items-center pb-2 border-b border-border/50">
                         <span className="text-muted-foreground">Vector Search (Top 50)</span>
                         <span className="text-green-500">Semantic</span>
                       </div>
                       <div className="flex justify-between items-center pb-2 border-b border-border/50">
                         <span className="text-muted-foreground">Keyword Search (Top 50)</span>
                         <span className="text-blue-500">Exact Match</span>
                       </div>
                       <div className="flex justify-between items-center pt-2 font-bold">
                         <span className="text-foreground">Merged Candidates</span>
                         <span className="text-primary">Max 60</span>
                       </div>
                    </div>
                  )}

                  {/* Placeholder for others */}
                  {!['chunking', 'embedding', 'retrieval'].includes(activeConcept.id) && (
                    <div className="bg-background border border-border/50 rounded-lg p-6 mt-auto flex items-center justify-center text-center">
                      <p className="font-mono text-sm text-muted-foreground">
                        {activeConcept.title} is actively mapped in the Docentra pipeline.
                      </p>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-background border-t border-border flex justify-between items-center shrink-0">
           <button onClick={() => onNavigateDeepDive(activeSection)} className="text-sm font-bold text-primary hover:underline flex items-center gap-1 focus:outline-none">
             Explore Deep Dive <ArrowRight className="w-4 h-4" />
           </button>
        </div>
      </motion.div>
    </div>,
    document.body
  );
}
