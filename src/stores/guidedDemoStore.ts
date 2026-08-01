import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { DemoService } from '@/services/DemoService';
import { DocumentService } from '@/services/DocumentService';
import { SessionService } from '@/services/SessionService';

export type GuidedStep = 'knowledge' | 'ingestion' | 'chat' | 'answer' | 'completed';

const DEMO_SUGGESTED_QUESTIONS = [
  'What is RAG?',
  'Explain chunking.',
  'What are embeddings?',
  'How does this project work?',
  'What technologies power this application?'
];

interface GuidedDemoState {
  // Persisted state
  isGuidedDemoActive: boolean;
  currentStep: GuidedStep;
  demoDocumentId: string | null;
  demoDocumentFileName: string | null;
  suggestedQuestions: string[];
  demoSessionId: string | null;
  hasCompletedFirstQuery: boolean;
  guideVersion: number;

  // Transient state (not persisted)
  isInitializing: boolean;
  isIngesting: boolean;
  ingestionStatusText: string | null;
  error: string | null;
  activeModal: 'preview' | 'architecture' | null;
  previewUrl: string | null;
  loadingPreview: boolean;

  // Actions
  setStep: (step: GuidedStep) => void;
  setDemoSessionId: (id: string | null) => void;
  initializeAndStartGuidedDemo: () => Promise<{ success: boolean; error?: string }>;
  restartGuidedDemo: () => Promise<{ success: boolean; error?: string }>;
  exitGuidedDemo: () => void;
  completeFirstQuery: () => void;
  openPreview: () => Promise<void>;
  closePreview: () => void;
  openArchitecture: () => void;
  closeArchitecture: () => void;
  createOrReuseSession: () => Promise<string>;
  resetGuide: () => void;
}

export const useGuidedDemoStore = create<GuidedDemoState>()(
  persist(
    (set, get) => ({
      // Initial Persisted State
      isGuidedDemoActive: false,
      currentStep: 'knowledge',
      demoDocumentId: null,
      demoDocumentFileName: null,
      suggestedQuestions: DEMO_SUGGESTED_QUESTIONS,
      demoSessionId: null,
      hasCompletedFirstQuery: false,
      guideVersion: 2,

      // Initial Transient State
      isInitializing: false,
      isIngesting: false,
      ingestionStatusText: null,
      error: null,
      activeModal: null,
      previewUrl: null,
      loadingPreview: false,

      setStep: (step: GuidedStep) => set({ currentStep: step }),

      setDemoSessionId: (id: string | null) => set({ demoSessionId: id }),

      initializeAndStartGuidedDemo: async () => {
        set({ isInitializing: true, isIngesting: false, ingestionStatusText: 'Connecting to knowledge pipeline...', error: null });
        try {
          // 1. Check existing documents
          let docs = await DocumentService.getDocuments().catch(() => []);
          
          let targetDoc = docs.find(
            (d) => d.fileName.toLowerCase().includes('demo guide') || d.fileName.toLowerCase() === 'demo guide.pdf'
          );

          // 2. If not found, try backend Demo initialize endpoint
          if (!targetDoc) {
            set({ ingestionStatusText: 'Initializing demo knowledge base...' });
            try {
              const initRes = await DemoService.initializeDemo();
              if (initRes.documents && initRes.documents.length > 0) {
                docs = await DocumentService.getDocuments();
                const firstDocName = initRes.documents[0].name.toLowerCase();
                targetDoc = docs.find((d) => d.fileName.toLowerCase() === firstDocName);
              }
            } catch (err) {
              console.warn('Backend Demo/initialize endpoint skipped or returned empty:', err);
            }
          }

          // 3. Fallback: Seed demo document directly via real upload pipeline if not in DB
          if (!targetDoc) {
            set({ isIngesting: true, ingestionStatusText: 'Uploading sample knowledge document...' });
            try {
              const pdfRes = await fetch('/demo/Demo Guide.pdf');
              if (!pdfRes.ok) throw new Error('Local demo asset not found');
              const pdfBlob = await pdfRes.blob();

              const formData = new FormData();
              formData.append('file', pdfBlob, 'Demo Guide.pdf');

              const uploadRes = await DocumentService.uploadDocument(formData);
              const { jobId, documentId } = uploadRes;

              // Poll ingestion status to ensure Qdrant indexing is complete before proceeding
              set({ ingestionStatusText: 'Chunking text & indexing vectors in Qdrant...' });
              let isDone = false;
              for (let attempt = 0; attempt < 25; attempt++) {
                await new Promise((r) => setTimeout(r, 1000));
                try {
                  const status = await DocumentService.getIngestStatus(jobId);
                  if (status.state === 2) {
                    // Completed
                    isDone = true;
                    break;
                  }
                  if (status.state === 3) {
                    console.error('Demo document ingestion failed:', status.error);
                    break;
                  }
                } catch {
                  // Ingest status polling network hiccup, continue waiting
                }
              }

              // Re-fetch document list
              docs = await DocumentService.getDocuments();
              targetDoc = docs.find((d) => d.id === documentId || d.fileName.toLowerCase().includes('demo guide'));
            } catch (uploadErr) {
              console.error('Direct demo document seed error:', uploadErr);
            }
          }

          // 4. Final document identification
          if (!targetDoc && docs.length > 0) {
            targetDoc = [...docs].sort(
              (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
            )[0];
          }

          set({
            isGuidedDemoActive: true,
            currentStep: 'knowledge',
            demoDocumentId: targetDoc ? targetDoc.id : null,
            demoDocumentFileName: targetDoc ? targetDoc.fileName : 'Demo Guide.pdf',
            suggestedQuestions: DEMO_SUGGESTED_QUESTIONS,
            hasCompletedFirstQuery: false,
            isInitializing: false,
            isIngesting: false,
            ingestionStatusText: null,
            error: null,
          });

          return { success: true };
        } catch (err: unknown) {
          const errMsg = err instanceof Error ? err.message : 'Failed to initialize Guided Demo with the backend.';
          set({
            isInitializing: false,
            isIngesting: false,
            ingestionStatusText: null,
            error: errMsg,
          });
          return { success: false, error: errMsg };
        }
      },

      restartGuidedDemo: async () => {
        set({
          isGuidedDemoActive: true,
          currentStep: 'knowledge',
          hasCompletedFirstQuery: false,
          activeModal: null,
        });
        return get().initializeAndStartGuidedDemo();
      },

      exitGuidedDemo: () => {
        const { previewUrl } = get();
        if (previewUrl && previewUrl.startsWith('blob:')) {
          URL.revokeObjectURL(previewUrl);
        }
        set({
          isGuidedDemoActive: false,
          activeModal: null,
          previewUrl: null,
          loadingPreview: false,
          isIngesting: false,
          ingestionStatusText: null,
        });
      },

      completeFirstQuery: () => {
        set({
          hasCompletedFirstQuery: true,
          currentStep: 'completed',
        });
      },

      openPreview: async () => {
        const { demoDocumentId } = get();
        set({ activeModal: 'preview', loadingPreview: true });

        if (demoDocumentId) {
          try {
            const url = await DocumentService.getDocumentPreviewUrl(demoDocumentId);
            set({ previewUrl: url, loadingPreview: false });
            return;
          } catch (err) {
            console.warn('Backend document preview failed, falling back to sample asset:', err);
          }
        }

        // Fallback to static sample PDF preview so modal always renders cleanly
        set({ previewUrl: '/demo/Demo Guide.pdf', loadingPreview: false });
      },

      closePreview: () => {
        const { previewUrl } = get();
        if (previewUrl && previewUrl.startsWith('blob:')) {
          URL.revokeObjectURL(previewUrl);
        }
        set({ activeModal: null, previewUrl: null, loadingPreview: false });
      },

      openArchitecture: () => {
        set({ activeModal: 'architecture' });
      },

      closeArchitecture: () => {
        set({ activeModal: null });
      },

      createOrReuseSession: async () => {
        const { demoSessionId } = get();

        if (demoSessionId) {
          try {
            // Verify session still exists on backend
            const sessionData = await SessionService.getSessionHistory(demoSessionId);
            if (sessionData && sessionData.session) {
              return demoSessionId;
            }
          } catch {
            // Session was deleted or expired, continue to create a new one
          }
        }

        // Create a new real session for the Guided Demo
        const newSession = await SessionService.createSession('KineticLogic Guided Demo');
        set({ demoSessionId: newSession.id });
        return newSession.id;
      },

      resetGuide: () => {
        const { previewUrl } = get();
        if (previewUrl && previewUrl.startsWith('blob:')) {
          URL.revokeObjectURL(previewUrl);
        }
        set({
          isGuidedDemoActive: false,
          currentStep: 'knowledge',
          demoDocumentId: null,
          demoDocumentFileName: null,
          suggestedQuestions: DEMO_SUGGESTED_QUESTIONS,
          demoSessionId: null,
          hasCompletedFirstQuery: false,
          isInitializing: false,
          isIngesting: false,
          ingestionStatusText: null,
          error: null,
          activeModal: null,
          previewUrl: null,
          loadingPreview: false,
        });
      },
    }),
    {
      name: 'kineticlogic-guided-demo-storage',
      storage: createJSONStorage(() => localStorage),
      // Crucial: Only persist stable data, exclude transient UI states
      partialize: (state) => ({
        isGuidedDemoActive: state.isGuidedDemoActive,
        currentStep: state.currentStep,
        demoDocumentId: state.demoDocumentId,
        demoDocumentFileName: state.demoDocumentFileName,
        suggestedQuestions: state.suggestedQuestions,
        demoSessionId: state.demoSessionId,
        hasCompletedFirstQuery: state.hasCompletedFirstQuery,
        guideVersion: state.guideVersion,
      }),
    }
  )
);
