'use client';

import { useState, useCallback, useRef } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, File, Loader2, CheckCircle, AlertCircle, ArrowRight, RefreshCcw } from 'lucide-react';
import { DocumentService } from '@/services/DocumentService';
import Link from 'next/link';
import { ErrorHandler } from '@/utils/ErrorHandler';
import toast from 'react-hot-toast';

export default function UploadPage() {
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);
  
  const [jobState, setJobState] = useState<number>(-1); // -1: Not started, 0: Queued, 1: Processing, 2: Completed, 3: Failed
  const [completedBatches, setCompletedBatches] = useState(0);
  const [totalBatches, setTotalBatches] = useState(0);
  
  const [errorType, setErrorType] = useState<'duplicate' | 'network' | 'validation' | 'backend' | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const resetState = () => {
    setUploading(false);
    setSuccess(false);
    setJobState(-1);
    setCompletedBatches(0);
    setTotalBatches(0);
    setErrorType(null);
    setErrorMessage('');
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  const processUpload = useCallback(async (file: File) => {
    resetState();
    
    // Client-side validation
    if (file.size > 5 * 1024 * 1024) {
      setErrorType('validation');
      setErrorMessage('File size exceeds the 5MB limit.');
      return;
    }
    
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext !== 'pdf' && ext !== 'txt') {
      setErrorType('validation');
      setErrorMessage('Invalid file type. Only .pdf and .txt are allowed.');
      return;
    }

    setUploading(true);
    
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const res = await DocumentService.uploadDocument(formData);
      
      setJobState(0); // Queued
      
      intervalRef.current = setInterval(async () => {
        try {
          const status = await DocumentService.getIngestStatus(res.jobId);
          setJobState(status.state);
          setCompletedBatches(status.completedBatches || 0);
          setTotalBatches(status.totalBatches || 0);
          
          if (status.state === 2) { // Completed
            if (intervalRef.current) clearInterval(intervalRef.current);
            setSuccess(true);
            setUploading(false);
            toast.success('Document uploaded');
          } else if (status.state === 3) { // Failed
            if (intervalRef.current) clearInterval(intervalRef.current);
            setErrorType('backend');
            setErrorMessage(status.error || 'Ingestion failed during processing.');
            setUploading(false);
          }
        } catch (err: unknown) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          setErrorType('backend');
          setErrorMessage(ErrorHandler.handle(err));
          setUploading(false);
        }
      }, 1000);
      
    } catch (err: unknown) {
      setUploading(false);
      const msg = ErrorHandler.handle(err);
      if (msg === 'Conflict') {
        setErrorType('duplicate');
        setErrorMessage('This document has already been uploaded.');
      } else {
        setErrorType('backend');
        setErrorMessage(msg);
      }
    }
  }, []);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0 || uploading) return;
    processUpload(acceptedFiles[0]);
  }, [uploading, processUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    accept: { 'application/pdf': ['.pdf'], 'text/plain': ['.txt'] },
    maxFiles: 1,
    disabled: uploading
  });
  
  // Calculate Progress
  let progressStr = '0%';
  let progressPct = 0;
  if (totalBatches > 0) {
    progressPct = Math.min(100, Math.round((completedBatches / totalBatches) * 100));
    progressStr = `${progressPct}%`;
  }
  
  const getStageText = () => {
    if (jobState === 0) return 'Queued...';
    if (jobState === 1) return 'Processing...';
    if (jobState === 2) return 'Completed';
    if (jobState === 3) return 'Failed';
    return 'Uploading...';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-3xl font-bold">Ingest Knowledge</h1>
      </div>

      <div 
        {...getRootProps()} 
        aria-label="Upload document area"
        className={`border-2 border-dashed p-8 md:p-16 flex flex-col items-center justify-center transition-colors rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
          uploading ? 'opacity-90 cursor-not-allowed bg-muted border-border' : 
          isDragActive ? 'border-primary bg-primary/5 cursor-pointer' : 'border-border bg-card hover:bg-muted cursor-pointer'
        }`}
      >
        <input {...getInputProps()} aria-label="File input" />
        
        {uploading ? (
          <div className="flex flex-col items-center space-y-6 w-full max-w-md" role="status" aria-live="polite">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
            <div className="text-center space-y-2 w-full">
              <p className="font-heading text-xl font-bold">{getStageText()}</p>
              {jobState === 1 && totalBatches > 0 && (
                <p className="font-mono text-sm text-muted-foreground">{completedBatches} / {totalBatches} batches</p>
              )}
              {(jobState === 0 || (jobState === 1 && totalBatches === 0)) && (
                <p className="font-mono text-sm text-muted-foreground">Analyzing document...</p>
              )}
            </div>
            <div className="w-full h-3 bg-muted rounded-full overflow-hidden border border-border/50">
              <div 
                className="h-full bg-primary transition-all duration-300 rounded-full" 
                style={{ width: progressStr }} 
                role="progressbar"
                aria-valuenow={progressPct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Upload progress"
              />
            </div>
            <p className="font-mono text-sm text-primary">{progressStr}</p>
          </div>
        ) : success ? (
          <div role="status" aria-live="polite" className="flex flex-col items-center space-y-6 w-full max-w-md">
            <CheckCircle className="w-16 h-16 text-green-500" />
            <div className="text-center">
              <p className="font-heading text-xl font-bold text-foreground">Document Successfully Indexed</p>
              <p className="font-mono text-sm text-muted-foreground mt-2">The vectors are now available for RAG queries.</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 w-full justify-center mt-4">
              <Link href="/dashboard/documents" onClick={(e) => e.stopPropagation()} className="px-6 py-3 bg-primary text-primary-foreground text-sm font-mono hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 rounded-lg focus-visible:ring-2 focus-visible:ring-primary">
                View Documents <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/dashboard/chat" onClick={(e) => e.stopPropagation()} className="px-6 py-3 border border-border/50 bg-card text-foreground text-sm font-mono hover:bg-muted transition-colors flex items-center justify-center gap-2 rounded-lg focus-visible:ring-2 focus-visible:ring-primary">
                Create Chat Session
              </Link>
            </div>
            <button onClick={(e) => { e.stopPropagation(); resetState(); }} className="mt-4 text-xs font-mono text-muted-foreground hover:text-primary transition-colors focus:outline-none focus-visible:underline">
              Upload Another File
            </button>
          </div>
        ) : errorType === 'duplicate' ? (
          <div role="alert" className="flex flex-col items-center space-y-6 text-center w-full max-w-md">
            <AlertCircle className="w-16 h-16 text-amber-500" />
            <div>
              <p className="font-heading text-xl font-bold">This document already exists.</p>
              <p className="font-mono text-sm text-muted-foreground mt-2">{errorMessage}</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 w-full justify-center mt-4">
              <Link href="/dashboard/documents" onClick={(e) => e.stopPropagation()} className="px-6 py-3 bg-primary text-primary-foreground text-sm font-mono hover:bg-primary/90 transition-colors flex items-center justify-center rounded-lg focus-visible:ring-2 focus-visible:ring-primary">
                Go to Documents
              </Link>
              <button onClick={(e) => { e.stopPropagation(); resetState(); }} className="px-6 py-3 border border-border/50 bg-card text-foreground text-sm font-mono hover:bg-muted transition-colors rounded-lg focus-visible:ring-2 focus-visible:ring-primary">
                Upload Another File
              </button>
            </div>
          </div>
        ) : errorType ? (
          <div role="alert" className="flex flex-col items-center space-y-6 text-center w-full max-w-md">
            <AlertCircle className="w-16 h-16 text-destructive" />
            <div>
              <p className="font-heading text-xl font-bold text-destructive">Upload Failed</p>
              <p className="font-mono text-sm text-muted-foreground mt-2">{errorMessage}</p>
            </div>
            <button onClick={(e) => { e.stopPropagation(); resetState(); }} className="px-6 py-3 bg-primary text-primary-foreground text-sm font-mono hover:bg-primary/90 transition-colors flex items-center gap-2 rounded-lg focus-visible:ring-2 focus-visible:ring-primary">
              <RefreshCcw className="w-4 h-4" /> Retry
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center space-y-4 text-muted-foreground">
            <Upload className="w-16 h-16 mb-4" />
            <p className="font-heading text-xl font-bold text-foreground">Select a file to import</p>
            <p className="font-mono text-sm text-center">Drag & drop a PDF or TXT here, or click to select.</p>
            <p className="font-mono text-xs opacity-70 mt-4">Maximum file size: 5MB</p>
          </div>
        )}
      </div>
    </div>
  );
}
