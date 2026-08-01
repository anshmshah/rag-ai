'use client';

import { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useGuidedDemoStore, GuidedStep } from '@/stores/guidedDemoStore';
import { 
  Sparkles, 
  X, 
  ChevronRight, 
  ChevronLeft, 
  Eye, 
  Layers, 
  MessageSquare, 
  CheckCircle2, 
  RotateCcw, 
  Upload,
  Minimize2,
  Maximize2,
  ExternalLink,
  Loader2,
  Database
} from 'lucide-react';
import DocumentPreviewModal from './DocumentPreviewModal';
import ArchitectureExplorerModal from '@/components/landing/ArchitectureExplorerModal';

export default function GuidedDemoGuide() {
  const router = useRouter();
  const pathname = usePathname();
  const [isMinimized, setIsMinimized] = useState(false);

  const {
    isGuidedDemoActive,
    currentStep,
    demoDocumentFileName,
    demoSessionId,
    activeModal,
    previewUrl,
    loadingPreview,
    isInitializing,
    isIngesting,
    ingestionStatusText,
    setStep,
    exitGuidedDemo,
    restartGuidedDemo,
    openPreview,
    closePreview,
    openArchitecture,
    closeArchitecture,
    createOrReuseSession,
  } = useGuidedDemoStore();

  if (!isGuidedDemoActive) return null;

  // Step indices
  const stepMap: Record<GuidedStep, number> = {
    knowledge: 1,
    ingestion: 2,
    chat: 3,
    answer: 4,
    completed: 4,
  };

  const currentStepNumber = stepMap[currentStep] || 1;
  const isChatRouteForDemo = Boolean(demoSessionId && pathname === `/dashboard/chat/${demoSessionId}`);

  const handleGoToChat = async () => {
    try {
      const sessionId = await createOrReuseSession();
      setStep('answer');
      router.push(`/dashboard/chat/${sessionId}`);
    } catch (e) {
      console.error('Failed to navigate to chat session:', e);
    }
  };

  return (
    <>
      {/* Floating Guide Container */}
      <div 
        className={`fixed z-40 transition-all duration-300 ${
          isMinimized 
            ? 'bottom-4 right-4 sm:bottom-6 sm:right-6' 
            : 'bottom-4 right-4 left-4 sm:left-auto sm:right-6 sm:bottom-6 sm:max-w-md w-auto'
        }`}
        aria-live="polite"
      >
        {isMinimized ? (
          <button
            onClick={() => setIsMinimized(false)}
            className="flex items-center gap-2 px-4 py-2.5 bg-card border border-primary/40 shadow-2xl text-foreground text-xs font-mono rounded-full hover:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-all group"
            title="Expand Guided Demo"
            aria-label="Expand Guided Demo"
          >
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="font-heading font-semibold text-primary">Guided Demo</span>
            <span className="text-muted-foreground">({currentStepNumber}/4)</span>
            <Maximize2 className="w-3.5 h-3.5 text-muted-foreground group-hover:text-foreground ml-1" />
          </button>
        ) : (
          <div className="bg-card/95 backdrop-blur-md border border-primary/30 shadow-2xl rounded-2xl p-5 sm:p-6 text-card-foreground ring-1 ring-primary/20 animate-in slide-in-from-bottom-5 duration-300">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-border/50 mb-4">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-primary/10 rounded-md text-primary">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-heading text-sm font-bold text-foreground">Guided Demo</h4>
                  <p className="text-[11px] font-mono text-muted-foreground">
                    {currentStep === 'completed' ? 'Walkthrough Complete' : `Step ${currentStepNumber} of 4`}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setIsMinimized(true)}
                  className="p-1 text-muted-foreground hover:text-foreground rounded transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  title="Minimize guide"
                  aria-label="Minimize guide"
                >
                  <Minimize2 className="w-4 h-4" />
                </button>
                <button
                  onClick={exitGuidedDemo}
                  className="p-1 text-muted-foreground hover:text-destructive rounded transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-destructive"
                  title="Exit Guided Demo"
                  aria-label="Exit Guided Demo"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Progress indicator bar */}
            {currentStep !== 'completed' && (
              <div className="grid grid-cols-4 gap-1.5 mb-4" role="progressbar" aria-valuenow={currentStepNumber} aria-valuemin={1} aria-valuemax={4} aria-label="Guided Demo Progress">
                {[1, 2, 3, 4].map((s) => (
                  <div
                    key={s}
                    className={`h-1 rounded-full transition-all duration-300 ${
                      s <= currentStepNumber ? 'bg-primary' : 'bg-muted'
                    }`}
                  />
                ))}
              </div>
            )}

            {/* Loading / Ingestion Progress State */}
            {(isInitializing || isIngesting) && (
              <div className="py-3 px-3.5 mb-3 bg-primary/5 border border-primary/20 rounded-xl flex items-center gap-3 animate-pulse" role="status" aria-live="assertive">
                <Loader2 className="w-4 h-4 text-primary animate-spin shrink-0" />
                <p className="text-xs font-mono text-primary font-medium">
                  {ingestionStatusText || 'Synchronizing knowledge base...'}
                </p>
              </div>
            )}

            {/* Step 1: Knowledge */}
            {currentStep === 'knowledge' && (
              <div className="space-y-4">
                <div>
                  <h5 className="font-heading font-bold text-sm text-foreground mb-1">
                    1. Real Knowledge Base
                  </h5>
                  <p className="text-xs font-mono text-muted-foreground leading-relaxed">
                    KineticLogic loaded <span className="text-primary font-semibold">{demoDocumentFileName || 'Demo Guide.pdf'}</span> so you can experience document-grounded AI without uploading your own files first.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2">
                  <button
                    onClick={openPreview}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-muted hover:bg-muted/80 text-foreground text-xs font-mono border border-border/50 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <Eye className="w-3.5 h-3.5 text-primary" /> Preview Document
                  </button>
                  <button
                    onClick={() => setStep('ingestion')}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-mono rounded-lg transition-colors font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    Next: Ingestion <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Ingestion */}
            {currentStep === 'ingestion' && (
              <div className="space-y-4">
                <div>
                  <h5 className="font-heading font-bold text-sm text-foreground mb-1">
                    2. Ingestion & Vector Indexing
                  </h5>
                  <p className="text-xs font-mono text-muted-foreground leading-relaxed mb-2.5">
                    The document was parsed into 6-sentence overlapping windows, embedded via Jina AI, and indexed into Qdrant for semantic search.
                  </p>

                  <div className="flex items-center gap-2 p-2.5 bg-muted/40 border border-border/50 rounded-lg text-[11px] font-mono text-muted-foreground">
                    <Database className="w-3.5 h-3.5 text-green-500 shrink-0" />
                    <span>Qdrant vector collection: <strong className="text-foreground">Indexed & Ready</strong></span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2">
                  <button
                    onClick={openArchitecture}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-muted hover:bg-muted/80 text-foreground text-xs font-mono border border-border/50 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <Layers className="w-3.5 h-3.5 text-primary" /> See Ingestion Flow
                  </button>
                  <button
                    onClick={() => setStep('chat')}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-mono rounded-lg transition-colors font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    Next: RAG Chat <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="flex justify-start">
                  <button
                    onClick={() => setStep('knowledge')}
                    className="text-[11px] font-mono text-muted-foreground hover:text-foreground flex items-center gap-1 focus:outline-none focus-visible:underline"
                  >
                    <ChevronLeft className="w-3 h-3" /> Back
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: RAG Session Creation */}
            {currentStep === 'chat' && (
              <div className="space-y-4">
                <div>
                  <h5 className="font-heading font-bold text-sm text-foreground mb-1">
                    3. Stateful RAG Session
                  </h5>
                  <p className="text-xs font-mono text-muted-foreground leading-relaxed">
                    KineticLogic maintains conversational context across queries. Let&apos;s create a dedicated session to interact with your knowledge base.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2">
                  <button
                    onClick={handleGoToChat}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-mono rounded-lg transition-colors font-semibold shadow-lg shadow-primary/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <MessageSquare className="w-3.5 h-3.5" /> Start RAG Chat Session
                  </button>
                </div>
                <div className="flex justify-start">
                  <button
                    onClick={() => setStep('ingestion')}
                    className="text-[11px] font-mono text-muted-foreground hover:text-foreground flex items-center gap-1 focus:outline-none focus-visible:underline"
                  >
                    <ChevronLeft className="w-3 h-3" /> Back
                  </button>
                </div>
              </div>
            )}

            {/* Step 4: Asking Grounded Questions */}
            {currentStep === 'answer' && (
              <div className="space-y-4">
                {isChatRouteForDemo ? (
                  <div>
                    <h5 className="font-heading font-bold text-sm text-foreground mb-1">
                      4. Ask the Knowledge Base
                    </h5>
                    <p className="text-xs font-mono text-muted-foreground leading-relaxed">
                      Click one of the suggested questions above the input (or type your own), then click <span className="text-foreground font-semibold">Send</span> to trigger real retrieval, reranking, and Groq LLM streaming.
                    </p>
                  </div>
                ) : (
                  <div>
                    <h5 className="font-heading font-bold text-sm text-foreground mb-1">
                      4. Continue Guided Chat
                    </h5>
                    <p className="text-xs font-mono text-muted-foreground leading-relaxed mb-3">
                      Your guided chat session is ready. Return to the chat page to ask questions about your knowledge base.
                    </p>
                    <button
                      onClick={handleGoToChat}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-mono rounded-lg transition-colors font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Open Guided Chat Session
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Step 5: Completed */}
            {currentStep === 'completed' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-green-500">
                  <CheckCircle2 className="w-5 h-5" />
                  <h5 className="font-heading font-bold text-sm text-foreground">
                    Guided Demo Complete!
                  </h5>
                </div>
                <p className="text-xs font-mono text-muted-foreground leading-relaxed">
                  You&apos;ve experienced the full KineticLogic RAG pipeline end-to-end:
                </p>

                <div className="space-y-1.5 bg-muted/40 p-3 rounded-lg border border-border/40 text-[11px] font-mono text-muted-foreground">
                  <div className="flex items-center gap-2 text-foreground">
                    <span className="text-green-500">✓</span> Seeded & loaded real knowledge document
                  </div>
                  <div className="flex items-center gap-2 text-foreground">
                    <span className="text-green-500">✓</span> Verified chunking & Qdrant vector storage
                  </div>
                  <div className="flex items-center gap-2 text-foreground">
                    <span className="text-green-500">✓</span> Established stateful RAG context
                  </div>
                  <div className="flex items-center gap-2 text-foreground">
                    <span className="text-green-500">✓</span> Streamed grounded AI answer via Groq LLM
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2">
                  <button
                    onClick={() => {
                      exitGuidedDemo();
                      router.push('/dashboard/upload');
                    }}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-mono rounded-lg transition-colors font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <Upload className="w-3.5 h-3.5" /> Ingest My Own File
                  </button>
                  <button
                    onClick={() => restartGuidedDemo()}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground text-xs font-mono border border-border/50 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    title="Restart Guide"
                    aria-label="Restart Guide"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Restart
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Shared Modals conditionally launched by Guide */}
      <DocumentPreviewModal
        isOpen={activeModal === 'preview'}
        onClose={closePreview}
        fileName={demoDocumentFileName || 'Demo Guide.pdf'}
        previewUrl={previewUrl}
        loading={loadingPreview}
      />

      <ArchitectureExplorerModal
        isOpen={activeModal === 'architecture'}
        onClose={closeArchitecture}
        initialSection="ingestion"
        onNavigateDeepDive={() => {
          closeArchitecture();
          router.push('/#architecture');
        }}
      />
    </>
  );
}
