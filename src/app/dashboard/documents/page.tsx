'use client';

import { useEffect, useState, useMemo } from 'react';
import { DocumentService } from '@/services/DocumentService';
import { Document } from '@/types/backend';
import { FileText, Search, AlertCircle, ArrowRight, Eye, Download, Trash2, X } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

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

  // Modals state
  const [previewDoc, setPreviewDoc] = useState<Document | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [deleteDoc, setDeleteDoc] = useState<Document | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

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

  const handlePreview = async (doc: Document) => {
    setLoadingPreview(true);
    setPreviewDoc(doc);
    try {
      const url = await DocumentService.getDocumentPreviewUrl(doc.id);
      setPreviewUrl(url);
    } catch (err) {
      toast.error('Failed to load document preview.');
      setPreviewDoc(null);
    } finally {
      setLoadingPreview(false);
    }
  };

  const closePreview = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setPreviewDoc(null);
  };

  const handleDownload = async (doc: Document) => {
    try {
      toast.loading(`Downloading ${doc.fileName}...`, { id: 'download' });
      await DocumentService.downloadDocument(doc.id, doc.fileName);
      toast.success('Download complete.', { id: 'download' });
    } catch (err) {
      toast.error('Failed to download document.', { id: 'download' });
    }
  };

  const handleDelete = async () => {
    if (!deleteDoc) return;
    setIsDeleting(true);
    try {
      await DocumentService.deleteDocument(deleteDoc.id);
      toast.success(`${deleteDoc.fileName} deleted successfully.`);
      setDocuments(prev => prev.filter(d => d.id !== deleteDoc.id));
      setDeleteDoc(null);
    } catch (err) {
      toast.error('Failed to delete document.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 relative">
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
              className="w-full md:w-64 h-10 pl-10 pr-4 border border-border/50 bg-input focus:border-primary focus:outline-none focus-visible:ring-1 focus-visible:ring-primary text-sm font-mono transition-colors rounded-lg"
            />
          </div>
          
          <select 
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value as SortOption)}
            aria-label="Sort documents"
            className="w-full sm:w-auto h-10 px-3 border border-border/50 bg-input focus:border-primary focus:outline-none focus-visible:ring-1 focus-visible:ring-primary text-sm font-mono transition-colors cursor-pointer rounded-lg"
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
            <div key={i} className="border border-border/50 bg-card p-6 flex flex-col gap-4 animate-pulse rounded-2xl shadow-sm">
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
        <div className="border border-border/50 bg-card p-16 flex flex-col items-center text-center rounded-2xl shadow-sm">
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
        <div className="p-16 flex flex-col items-center text-center border border-border/50 border-dashed rounded-2xl">
          <h2 className="font-heading text-lg font-bold mb-2">No results found</h2>
          <p className="text-muted-foreground text-sm font-mono">No documents match your search query "{searchQuery}".</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAndSortedDocs.map(doc => (
            <div key={doc.id} className="border border-border/50 bg-card p-6 flex flex-col justify-between group hover:border-primary/50 transition-colors rounded-2xl shadow-sm">
              <div className="flex items-start justify-between mb-4">
                <div className="p-2 bg-primary/10 text-primary shrink-0 rounded-lg">
                  <FileText className="w-6 h-6" />
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className="px-2 py-1 bg-green-500/10 text-green-500 text-[10px] font-mono uppercase tracking-wider rounded-md">
                    Available
                  </span>
                  <span className="text-xs font-mono text-muted-foreground" title={new Date(doc.uploadedAt).toLocaleString()}>
                    {getRelativeTime(doc.uploadedAt)}
                  </span>
                </div>
              </div>
              <h3 className="font-heading font-bold truncate mb-2 leading-tight" title={doc.fileName}>{doc.fileName}</h3>
              
              <div className="flex items-center justify-between mt-auto pt-4 border-t border-border/50">
                <p className="text-xs font-mono text-muted-foreground truncate">
                  {new Date(doc.uploadedAt).toLocaleDateString()}
                </p>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => handlePreview(doc)}
                    className="p-1.5 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded transition-colors"
                    title="Preview Document"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => handleDownload(doc)}
                    className="p-1.5 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded transition-colors"
                    title="Download PDF"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => setDeleteDoc(doc)}
                    className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded transition-colors"
                    title="Delete Document"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-card border border-border/50 shadow-2xl max-w-md w-full p-6 animate-in zoom-in-95 duration-200 rounded-2xl">
            <h3 className="font-heading text-xl font-bold mb-2">Delete Document?</h3>
            <p className="text-muted-foreground font-mono text-sm mb-6">
              Are you sure you want to delete <span className="font-bold text-foreground">"{deleteDoc.fileName}"</span>? This action cannot be undone, and the document will be removed from your vector database immediately.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button 
                onClick={() => setDeleteDoc(null)}
                disabled={isDeleting}
                className="px-4 py-2 border border-border/50 hover:bg-muted text-sm font-mono transition-colors rounded-lg disabled:opacity-50"
              >
                Cancel
              </button>
              <button 
                onClick={handleDelete}
                disabled={isDeleting}
                className="px-4 py-2 bg-destructive text-destructive-foreground text-sm font-mono hover:bg-destructive/90 transition-colors rounded-lg disabled:opacity-50"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-background/90 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-card border border-border/50 shadow-2xl w-full max-w-5xl h-full max-h-[90vh] flex flex-col animate-in slide-in-from-bottom-4 duration-300 rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-border/50 bg-muted/20">
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-primary" />
                <h3 className="font-heading font-bold truncate max-w-sm sm:max-w-xl">{previewDoc.fileName}</h3>
              </div>
              <button 
                onClick={closePreview}
                className="p-2 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-hidden relative bg-black/5">
              {loadingPreview ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
                  <p className="font-mono text-sm text-muted-foreground animate-pulse">Decrypting and loading PDF...</p>
                </div>
              ) : previewUrl ? (
                <iframe src={`${previewUrl}#toolbar=0`} className="w-full h-full border-none" title="PDF Preview" />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-muted-foreground font-mono">
                  Failed to load preview.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
