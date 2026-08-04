'use client';

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { FileText, X } from 'lucide-react';

interface DocumentPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  fileName: string;
  previewUrl: string | null;
  loading: boolean;
}

export default function DocumentPreviewModal({
  isOpen,
  onClose,
  fileName,
  previewUrl,
  loading,
}: DocumentPreviewModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setTimeout(() => {
        closeBtnRef.current?.focus();
      }, 50);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const content = (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-background/90 backdrop-blur-sm animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="document-preview-title"
    >
      <div 
        className="bg-card border border-border/50 shadow-2xl w-full max-w-5xl h-full max-h-[90vh] flex flex-col animate-in slide-in-from-bottom-4 duration-300 rounded-2xl overflow-hidden focus:outline-none overscroll-contain"
        tabIndex={-1}
      >
        <div className="flex items-center justify-between p-4 border-b border-border/50 bg-muted/20">
          <div className="flex items-center gap-3">
            <FileText className="w-5 h-5 text-primary" />
            <h3 id="document-preview-title" className="font-heading font-bold truncate max-w-sm sm:max-w-xl">
              {fileName}
            </h3>
          </div>
          <button
            ref={closeBtnRef}
            onClick={onClose}
            className="p-2 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label="Close document preview"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-hidden relative bg-black/5">
          {loading ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
              <p className="font-mono text-sm text-muted-foreground animate-pulse">Decrypting and loading PDF...</p>
            </div>
          ) : previewUrl ? (
            <iframe
              src={`${previewUrl}#toolbar=0`}
              className="w-full h-full border-none"
              title={`Preview of ${fileName}`}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-muted-foreground font-mono">
              Failed to load document preview.
            </div>
          )}
        </div>
      </div>
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(content, document.body);
  }
  return content;
}
