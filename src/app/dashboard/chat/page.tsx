'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { SessionService } from '@/services/SessionService';
import { Button } from '@/components/ui/button';
import { Loader2, MessageSquarePlus } from 'lucide-react';

export default function NewChatPage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    try {
      const session = await SessionService.createSession(title);
      router.push(`/dashboard/chat/${session.id}`);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-24">
      <div className="border border-border/50 bg-card p-12 flex flex-col items-center text-center shadow-2xl rounded-2xl">
        <MessageSquarePlus className="w-12 h-12 text-primary mb-6" />
        <h1 className="font-heading text-3xl font-bold mb-4">Initialize RAG Session</h1>
        <p className="text-muted-foreground mb-8 font-mono text-sm">
          Create a new conversational context. All queries in this session will maintain semantic memory.
        </p>

        <form onSubmit={handleCreate} className="w-full space-y-4">
          <input 
            type="text" 
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="e.g. SOC2 Compliance Audit Analysis" 
            aria-label="Session title"
            className="w-full bg-input border border-border/50 px-4 py-3 text-lg font-mono focus:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors text-center rounded-xl"
            required
            autoFocus
          />
          <Button type="submit" disabled={loading} className="w-full h-12 text-lg rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-primary">
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Establish Context"}
          </Button>
        </form>
      </div>
    </div>
  );
}
