'use client';

import { useEffect, useState } from 'react';
import { DocumentService } from '@/services/DocumentService';
import { Document } from '@/types/backend';
import { FileText, Loader2, Search } from 'lucide-react';

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    DocumentService.getDocuments().then(data => {
      setDocuments(data);
      setLoading(false);
    });
  }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-3xl font-bold">Knowledge Base</h1>
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search documents..." 
            className="w-64 h-10 pl-10 pr-4 border border-border bg-input focus:border-primary focus:outline-none text-sm font-mono transition-colors"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-24">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : documents.length === 0 ? (
        <div className="border border-border bg-card p-16 flex flex-col items-center text-center">
          <FileText className="w-12 h-12 text-muted-foreground mb-4" />
          <h2 className="font-heading text-xl font-bold mb-2">No Documents Indexed</h2>
          <p className="text-muted-foreground text-sm font-mono">Upload your first PDF to begin RAG processing.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {documents.map(doc => (
            <div key={doc.id} className="border border-border bg-card p-6 flex flex-col hover:border-primary transition-colors group cursor-pointer">
              <div className="flex items-start justify-between mb-4">
                <FileText className="w-8 h-8 text-primary group-hover:scale-110 transition-transform" />
                <span className="text-xs font-mono text-muted-foreground">
                  {new Date(doc.uploadedAt).toLocaleDateString()}
                </span>
              </div>
              <h3 className="font-heading font-bold truncate mb-2">{doc.fileName}</h3>
              <p className="text-xs font-mono text-muted-foreground mt-auto">ID: {doc.id}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
