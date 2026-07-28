'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, File, Loader2, CheckCircle } from 'lucide-react';
import { DocumentService } from '@/services/DocumentService';
import { useRouter } from 'next/navigation';

export default function UploadPage() {
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;
    
    setUploading(true);
    setError('');
    setSuccess(false);
    setProgress(10);
    
    try {
      const file = acceptedFiles[0];
      const formData = new FormData();
      formData.append('file', file);
      
      const res = await DocumentService.uploadDocument(formData);
      setProgress(50);
      
      const interval = setInterval(async () => {
        try {
          const status = await DocumentService.getIngestStatus(res.jobId);
          setProgress(50 + (status.progress / 2));
          if (status.status === 'completed') {
            clearInterval(interval);
            setProgress(100);
            setSuccess(true);
            setUploading(false);
            setTimeout(() => {
              router.push('/dashboard/documents');
            }, 1500);
          }
        } catch (err) {
          clearInterval(interval);
          throw err;
        }
      }, 1000);
      
    } catch (err: any) {
      setError(err.message || 'Upload failed');
      setUploading(false);
      setProgress(0);
    }
  }, [router]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1
  });

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-3xl font-bold">Ingest Knowledge</h1>
      </div>

      <div 
        {...getRootProps()} 
        className={`border-2 border-dashed p-16 flex flex-col items-center justify-center transition-colors cursor-pointer ${
          isDragActive ? 'border-primary bg-primary/5' : 'border-border bg-card hover:bg-muted'
        }`}
      >
        <input {...getInputProps()} />
        {uploading ? (
          <div className="flex flex-col items-center space-y-4 w-full max-w-md">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
            <p className="font-mono text-sm">Processing Document...</p>
            <div className="w-full h-2 bg-muted overflow-hidden">
              <div className="h-full bg-primary transition-all duration-300" style={{ width: `${progress}%` }} />
            </div>
          </div>
        ) : success ? (
          <div className="flex flex-col items-center space-y-4 text-green-500">
            <CheckCircle className="w-12 h-12" />
            <p className="font-mono text-sm">Vectorization Complete.</p>
          </div>
        ) : (
          <div className="flex flex-col items-center space-y-4 text-muted-foreground">
            <Upload className="w-12 h-12" />
            <p className="font-mono text-sm text-center">Drag & drop a PDF here, or click to select.</p>
          </div>
        )}
      </div>
      
      {error && (
        <div className="p-4 border border-destructive bg-destructive/10 text-destructive font-mono text-sm">
          {error}
        </div>
      )}
    </div>
  );
}
