'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { MessageSquare, Plus, Search, Trash2, Edit2, Loader2, AlertCircle, Clock } from 'lucide-react';
import { SessionService } from '@/services/SessionService';
import { ChatSession } from '@/types/backend';
import Link from 'next/link';
import { formatDistanceToNow, format } from 'date-fns';
import toast from 'react-hot-toast';
import { ErrorHandler } from '@/utils/ErrorHandler';

export default function SessionsPage() {
  const router = useRouter();
  
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'a-z'>('newest');
  
  // Dialog States
  const [creating, setCreating] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newMode, setNewMode] = useState<'rag' | 'general'>('rag');

  const [renameTarget, setRenameTarget] = useState<ChatSession | null>(null);
  const [renameTitle, setRenameTitle] = useState('');
  const [renaming, setRenaming] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ChatSession | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadSessions = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await SessionService.getSessions();
      setSessions(data);
    } catch (err: any) {
      setError(ErrorHandler.handle(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSessions();
  }, []);

  const handleCreate = async () => {
    if (!newTitle.trim()) return;
    setCreating(true);
    try {
      const created = await SessionService.createSession(newTitle.trim());
      localStorage.setItem(`chat-mode-${created.id}`, newMode);
      setSessions(prev => [created, ...prev]);
      setShowCreate(false);
      setNewTitle('');
      toast.success('Session created');
    } catch (err: any) {
      const msg = ErrorHandler.handle(err);
      if (msg === 'Conflict') {
        toast.error('A session with this name already exists.');
      } else {
        toast.error('Failed to create session: ' + msg);
      }
    } finally {
      setCreating(false);
    }
  };

  const handleRename = async () => {
    if (!renameTarget || !renameTitle.trim()) return;
    setRenaming(true);
    try {
      await SessionService.renameSession(renameTarget.id, renameTitle.trim());
      setSessions(prev => prev.map(s => s.id === renameTarget.id ? { ...s, title: renameTitle.trim() } : s));
      setRenameTarget(null);
      toast.success('Session renamed');
    } catch (err: any) {
      const msg = ErrorHandler.handle(err);
      if (msg === 'Conflict') {
        toast.error('A session with this name already exists.');
      } else {
        toast.error('Failed to rename session: ' + msg);
      }
    } finally {
      setRenaming(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await SessionService.deleteSession(deleteTarget.id);
      setSessions(prev => prev.filter(s => s.id !== deleteTarget.id));
      setDeleteTarget(null);
      toast.success('Session deleted');
    } catch (err: any) {
      toast.error('Failed to delete session: ' + ErrorHandler.handle(err));
    } finally {
      setDeleting(false);
    }
  };

  const filteredAndSorted = useMemo(() => {
    let result = [...sessions];
    
    if (search.trim()) {
      const query = search.toLowerCase();
      result = result.filter(s => s.title.toLowerCase().includes(query));
    }
    
    result.sort((a, b) => {
      if (sortOrder === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      if (sortOrder === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      if (sortOrder === 'a-z') return a.title.localeCompare(b.title);
      return 0;
    });
    
    return result;
  }, [sessions, search, sortOrder]);

  return (
    <div className="max-w-6xl mx-auto space-y-8 relative">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold">Chat Sessions</h1>
          <p className="text-muted-foreground font-mono text-sm mt-1">Manage your conversation history</p>
        </div>
        <button 
          onClick={() => { setNewTitle(''); setShowCreate(true); }}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 font-mono text-sm hover:bg-primary/90 transition-colors w-fit"
        >
          <Plus className="w-4 h-4" /> New Session
        </button>
      </div>

      {/* Controls */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search sessions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-card border border-border/50 pl-10 pr-4 py-2 font-mono text-sm focus:outline-none focus:border-primary transition-colors rounded-lg"
          />
        </div>
        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value as any)}
          className="bg-card border border-border/50 px-4 py-2 font-mono text-sm focus:outline-none focus:border-primary transition-colors rounded-lg"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="a-z">Alphabetical (A-Z)</option>
        </select>
      </div>

      {/* Content */}
      {error ? (
        <div className="flex flex-col items-center space-y-4 p-8 border border-destructive bg-destructive/10 text-destructive mt-8">
          <AlertCircle className="w-12 h-12" />
          <p className="font-mono">{error}</p>
          <button onClick={loadSessions} className="px-4 py-2 bg-destructive text-destructive-foreground hover:bg-destructive/90 font-mono text-sm">
            Retry Connection
          </button>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="border border-border/50 bg-card p-6 h-32 animate-pulse flex flex-col justify-between rounded-xl shadow-sm">
              <div className="h-5 bg-muted w-3/4 mb-4" />
              <div className="flex justify-between items-center">
                <div className="h-4 bg-muted w-1/3" />
                <div className="h-8 bg-muted w-16" />
              </div>
            </div>
          ))}
        </div>
      ) : sessions.length === 0 ? (
        <div className="border border-border/50 bg-card p-16 flex flex-col items-center justify-center text-center space-y-6 rounded-2xl shadow-sm">
          <MessageSquare className="w-16 h-16 text-muted-foreground" />
          <div>
            <h2 className="font-heading text-xl font-bold">No conversations yet</h2>
            <p className="font-mono text-sm text-muted-foreground mt-2">Create your first AI conversation to begin querying your documents.</p>
          </div>
          <button 
            onClick={() => { setNewTitle(''); setShowCreate(true); }}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 font-mono text-sm hover:bg-primary/90 transition-colors"
          >
            <Plus className="w-4 h-4" /> New Session
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAndSorted.map(session => (
            <div 
              key={session.id}
              onClick={() => router.push(`/dashboard/chat/${session.id}`)}
              className="group border border-border/50 bg-card hover:border-primary/50 transition-colors p-6 cursor-pointer flex flex-col justify-between space-y-4 relative overflow-hidden rounded-xl shadow-sm"
            >
              <div className="flex justify-between items-start gap-4">
                <h3 className="font-heading font-semibold text-lg truncate flex-1">{session.title}</h3>
                
                {/* Actions (visible on hover) */}
                <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity space-x-2" onClick={(e) => e.stopPropagation()}>
                  <button 
                    onClick={() => { setRenameTarget(session); setRenameTitle(session.title); }}
                    className="p-1.5 text-muted-foreground hover:text-primary transition-colors hover:bg-muted"
                    aria-label="Rename session"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => setDeleteTarget(session)}
                    className="p-1.5 text-muted-foreground hover:text-destructive transition-colors hover:bg-destructive/10"
                    aria-label="Delete session"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 text-muted-foreground font-mono text-xs">
                <Clock className="w-3.5 h-3.5" />
                <span>{formatDistanceToNow(new Date(session.createdAt), { addSuffix: true })}</span>
              </div>
            </div>
          ))}
          {filteredAndSorted.length === 0 && search.trim() && (
            <div className="col-span-full py-12 text-center text-muted-foreground font-mono">
              No sessions match your search.
            </div>
          )}
        </div>
      )}

      {/* Create Dialog */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <div className="bg-card border border-border/50 p-6 max-w-md w-full shadow-xl space-y-6 rounded-2xl">
            <h2 className="font-heading text-xl font-bold">New Chat Session</h2>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="font-mono text-xs uppercase text-muted-foreground">Session Title</label>
                <input 
                  type="text" 
                  value={newTitle} 
                  onChange={e => setNewTitle(e.target.value)}
                  placeholder="e.g. Q4 Financials Analysis"
                  className="w-full bg-background border border-border/50 px-4 py-2 font-mono text-sm focus:outline-none focus:border-primary transition-colors rounded-lg"
                  autoFocus
                />
              </div>
              <div className="space-y-2">
                <label className="font-mono text-xs uppercase text-muted-foreground">Conversation Mode</label>
                <div className="grid grid-cols-2 gap-4">
                  <label className={`border border-border/50 p-4 cursor-pointer flex flex-col space-y-1 transition-colors rounded-xl ${newMode === 'rag' ? 'bg-primary/10 border-primary' : 'bg-background hover:bg-muted'}`}>
                    <input type="radio" name="mode" value="rag" checked={newMode === 'rag'} onChange={() => setNewMode('rag')} className="sr-only" />
                    <span className="font-heading font-bold text-sm">Document RAG</span>
                    <span className="font-mono text-xs text-muted-foreground">Ask questions against uploaded PDFs.</span>
                  </label>
                  <label className={`border border-border/50 p-4 cursor-pointer flex flex-col space-y-1 transition-colors rounded-xl ${newMode === 'general' ? 'bg-primary/10 border-primary' : 'bg-background hover:bg-muted'}`}>
                    <input type="radio" name="mode" value="general" checked={newMode === 'general'} onChange={() => setNewMode('general')} className="sr-only" />
                    <span className="font-heading font-bold text-sm">General Chat</span>
                    <span className="font-mono text-xs text-muted-foreground">Standard AI conversation.</span>
                  </label>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <button 
                onClick={() => setShowCreate(false)} 
                disabled={creating}
                className="px-4 py-2 font-mono text-sm hover:bg-muted transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button 
                onClick={handleCreate} 
                disabled={creating || !newTitle.trim()}
                className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground font-mono text-sm hover:bg-primary/90 transition-colors disabled:opacity-50"
              >
                {creating && <Loader2 className="w-4 h-4 animate-spin" />} Create
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rename Dialog */}
      {renameTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <div className="bg-card border border-border/50 p-6 max-w-md w-full shadow-xl space-y-6 rounded-2xl">
            <h2 className="font-heading text-xl font-bold">Rename Session</h2>
            <div className="space-y-2">
              <label className="font-mono text-xs uppercase text-muted-foreground">Session Title</label>
              <input 
                type="text" 
                value={renameTitle} 
                onChange={e => setRenameTitle(e.target.value)}
                className="w-full bg-background border border-border/50 px-4 py-2 font-mono text-sm focus:outline-none focus:border-primary transition-colors rounded-lg"
                autoFocus
              />
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <button 
                onClick={() => setRenameTarget(null)} 
                disabled={renaming}
                className="px-4 py-2 font-mono text-sm hover:bg-muted transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button 
                onClick={handleRename} 
                disabled={renaming || !renameTitle.trim() || renameTitle.trim() === renameTarget.title}
                className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground font-mono text-sm hover:bg-primary/90 transition-colors disabled:opacity-50"
              >
                {renaming && <Loader2 className="w-4 h-4 animate-spin" />} Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Dialog */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <div className="bg-card border border-destructive/20 p-6 max-w-md w-full shadow-xl space-y-6">
            <div className="flex items-center gap-3 text-destructive">
              <AlertCircle className="w-6 h-6" />
              <h2 className="font-heading text-xl font-bold">Delete Session</h2>
            </div>
            <p className="font-mono text-sm text-muted-foreground">
              Are you sure you want to delete <span className="font-bold text-foreground">"{deleteTarget.title}"</span>? This action cannot be undone and will erase all conversation history.
            </p>
            <div className="flex justify-end gap-3 pt-4">
              <button 
                onClick={() => setDeleteTarget(null)} 
                disabled={deleting}
                className="px-4 py-2 font-mono text-sm hover:bg-muted transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button 
                onClick={handleDelete} 
                disabled={deleting}
                className="flex items-center gap-2 px-4 py-2 bg-destructive text-destructive-foreground font-mono text-sm hover:bg-destructive/90 transition-colors disabled:opacity-50"
              >
                {deleting && <Loader2 className="w-4 h-4 animate-spin" />} Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
