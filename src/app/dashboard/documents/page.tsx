'use client';

import { useEffect, useState, useMemo } from 'react';
import { DocumentService } from '@/services/DocumentService';
import { Document } from '@/types/backend';
import { FileText, Search, AlertCircle, ArrowRight } from 'lucide-react';
import Link from 'next/link';

// Helper for relative time
function getRelativeTime(dateString: string) {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (diffInSeconds < 60) return 'Just now';
  
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''} ago`;
  
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
  
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 30) return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
  
  return date.toLocaleDateString();
}

type SortOption = 'newest' | 'oldest' | 'az';

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState<SortOption>('newest');

  const fetchDocuments = () => {
    setLoading(true);
    setError(null);
    DocumentService.getDocuments()
      .then(data => {
        setDocuments(data || []);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError('Failed to securely connect to the Document API.');
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const filteredAndSortedDocs = useMemo(() => {
    let result = [...documents];
    
    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(doc => doc.fileName.toLowerCase().includes(q));
    }
    
    // Sort
    result.sort((a, b) => {
      if (sortOption === 'az') {
        return a.fileName.localeCompare(b.fileName);
      }
      const timeA = new Date(a.uploadedAt).getTime();
      const timeB = new Date(b.uploadedAt).getTime();
      if (sortOption === 'newest') return timeB - timeA;
      return timeA - timeB;
    });
    
    return result;
  }, [documents, searchQuery, sortOption]);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="font-heading text-3xl font-bold">Knowledge Base</h1>
        
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
          <div className="relative w-full md:w-auto">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search documents..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search documents"
              className="w-full md:w-64 h-10 pl-10 pr-4 border border-border bg-input focus:border-primary focus:outline-none focus-visible:ring-1 focus-visible:ring-primary text-sm font-mono transition-colors"
            />
          </div>
          
          <select 
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value as SortOption)}
            aria-label="Sort documents"
            className="w-full sm:w-auto h-10 px-3 border border-border bg-input focus:border-primary focus:outline-none focus-visible:ring-1 focus-visible:ring-primary text-sm font-mono transition-colors cursor-pointer"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="az">Alphabetical (A-Z)</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="border border-border bg-card p-6 flex flex-col gap-4 animate-pulse">
              <div className="flex justify-between">
                <div className="w-10 h-10 bg-muted rounded" />
                <div className="w-20 h-4 bg-muted rounded" />
              </div>
              <div className="w-3/4 h-6 bg-muted rounded" />
              <div className="w-1/2 h-4 bg-muted rounded mt-2" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="border border-destructive/20 bg-destructive/5 p-16 flex flex-col items-center text-center">
          <AlertCircle className="w-12 h-12 text-destructive mb-4" />
          <h2 className="font-heading text-xl font-bold mb-2 text-foreground">Unable to Load Documents</h2>
          <p className="text-muted-foreground text-sm font-mono max-w-md mb-6">{error}</p>
          <button 
            onClick={fetchDocuments}
            className="px-6 py-2 bg-primary text-primary-foreground font-mono text-sm hover:bg-primary/90 transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary"
          >
            Retry Connection
          </button>
        </div>
      ) : documents.length === 0 ? (
        <div className="border border-border bg-card p-16 flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-primary/10 flex items-center justify-center mb-6">
            <span className="text-3xl">📄</span>
          </div>
          <h2 className="font-heading text-2xl font-bold mb-3">No documents uploaded yet.</h2>
          <p className="text-muted-foreground text-sm font-mono mb-8 max-w-md">
            Upload your first PDF to begin building your knowledge base and unlocking RAG capabilities.
          </p>
          <Link 
            href="/dashboard/upload"
            className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground font-mono text-sm hover:bg-primary/90 transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary"
          >
            Upload Document <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : filteredAndSortedDocs.length === 0 ? (
        <div className="p-16 flex flex-col items-center text-center border border-border border-dashed">
          <h2 className="font-heading text-lg font-bold mb-2">No results found</h2>
          <p className="text-muted-foreground text-sm font-mono">No documents match your search query "{searchQuery}".</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAndSortedDocs.map(doc => (
            <div key={doc.id} className="border border-border bg-card p-6 flex flex-col hover:border-primary transition-colors group">
              <div className="flex items-start justify-between mb-4">
                <div className="p-2 bg-primary/10 text-primary shrink-0">
                  <FileText className="w-6 h-6" />
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className="px-2 py-1 bg-green-500/10 text-green-500 text-[10px] font-mono uppercase tracking-wider">
                    Available
                  </span>
                  <span className="text-xs font-mono text-muted-foreground" title={new Date(doc.uploadedAt).toLocaleString()}>
                    {getRelativeTime(doc.uploadedAt)}
                  </span>
                </div>
              </div>
              <h3 className="font-heading font-bold truncate mb-2 leading-tight" title={doc.fileName}>{doc.fileName}</h3>
              <p className="text-xs font-mono text-muted-foreground mt-auto truncate pt-4 border-t border-border/50">
                Uploaded: {new Date(doc.uploadedAt).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
