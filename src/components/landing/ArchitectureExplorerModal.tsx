'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { architectureFacts } from '@/config/architecture';

type SectionKey = 'ingestion' | 'storage' | 'generation';

interface ArchitectureExplorerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialSection?: SectionKey;
}

export default function ArchitectureExplorerModal({ 
  isOpen, 
  onClose,
  initialSection = 'ingestion'
}: ArchitectureExplorerModalProps) {
  const [activeSection, setActiveSection] = useState<SectionKey>(initialSection);
  const [activeConceptId, setActiveConceptId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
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
    // eslint-disable-next-line react-hooks/set-state-in-effect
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
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-6xl max-h-[90vh] bg-card border border-border shadow-2xl rounded-2xl overflow-hidden flex flex-col"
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
                    setActiveConceptId(null);
                  }}
                  className={`px-3 py-1.5 text-sm font-bold font-heading rounded-md transition-colors ${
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
              onClick={onClose}
              className="p-2 rounded-full hover:bg-accent text-muted-foreground hover:text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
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
                setActiveConceptId(null);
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
        <div className="flex flex-col md:flex-row flex-1 min-h-0 overflow-y-auto md:overflow-hidden">
          
          {/* Main Visualization Area */}
          <div className="flex-1 p-6 md:p-8 flex flex-col md:overflow-y-auto bg-background/50">
            <div className="max-w-2xl mb-8">
              <h3 className="text-2xl font-heading font-bold text-primary mb-2">
                {currentData.title} Pipeline
              </h3>
              <p className="text-muted-foreground text-lg">
                {currentData.description}
              </p>
            </div>

            <div className="flex-1 flex flex-col justify-center">
              {/* Pipeline Nodes */}
              <div className="flex flex-col md:flex-row gap-2 lg:gap-4 items-stretch md:items-center w-full max-w-4xl mx-auto justify-center">
                <AnimatePresence mode="wait">
                  {items.map((item, idx) => (
                    <motion.div 
                      key={`${activeSection}-${item.id}`}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1, duration: 0.3 }}
                      className="flex flex-col md:flex-row items-center flex-1 w-full"
                    >
                      {/* Card */}
                      <button
                        onClick={() => setActiveConceptId(item.id)}
                        className={`flex flex-row md:flex-col items-center gap-4 md:gap-3 p-4 md:p-4 lg:p-6 w-full md:w-28 lg:w-32 rounded-xl border text-left md:text-center transition-all ${
                          activeConceptId === item.id 
                            ? 'bg-primary/10 border-primary ring-1 ring-primary shadow-sm' 
                            : 'bg-card border-border hover:border-primary/50 hover:bg-accent/30'
                        }`}
                        aria-pressed={activeConceptId === item.id}
                      >
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                          activeConceptId === item.id ? 'bg-primary text-primary-foreground' : 'bg-primary/10 text-primary'
                        }`}>
                          <item.icon className="w-5 h-5" />
                        </div>
                        <span className="font-heading font-bold text-sm leading-tight">
                          {item.title}
                        </span>
                      </button>

                      {/* Arrow / Connector */}
                      {idx < items.length - 1 && activeSection !== 'storage' && (
                        <div className="hidden md:flex w-8 items-center justify-center text-muted-foreground shrink-0 mx-2">
                          <ArrowRight className="w-4 h-4" />
                        </div>
                      )}
                      {idx < items.length - 1 && activeSection !== 'storage' && (
                        <div className="md:hidden h-6 w-px bg-border my-1" />
                      )}
                    </motion.div>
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
          <div className="w-full md:w-[380px] lg:w-[420px] bg-sidebar border-t md:border-t-0 md:border-l border-border shrink-0 flex flex-col md:overflow-y-auto">
            {activeConcept ? (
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

                </motion.div>
              </AnimatePresence>
            ) : (
              <div className="p-8 h-full flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 rounded-full bg-accent flex items-center justify-center mb-4 text-muted-foreground">
                  <ArrowRight className="w-6 h-6" />
                </div>
                <h4 className="text-xl font-heading font-bold text-foreground mb-2">Interactive Pipeline</h4>
                <p className="text-muted-foreground text-sm">
                  Click any stage in the {currentData.title.toLowerCase()} pipeline to understand how it works internally.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-background border-t border-border flex justify-between items-center shrink-0">
           <Link href={`/architecture?section=${activeSection}`} onClick={onClose} className="text-sm font-bold text-primary hover:underline flex items-center gap-1">
             Explore Deep Dive <ArrowRight className="w-4 h-4" />
           </Link>
        </div>
      </motion.div>
    </div>,
    document.body
  );
}
