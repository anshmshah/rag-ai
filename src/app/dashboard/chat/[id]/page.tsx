'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import { ChatService } from '@/services/ChatService';
import { SessionService } from '@/services/SessionService';
import { Message, ChatSession } from '@/types/backend';
import { Send, Loader2, Bot, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ReactMarkdown from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import 'highlight.js/styles/github-dark.css';

export default function ChatSessionPage() {
  const params = useParams();
  const sessionId = params.id as string;
  const [session, setSession] = useState<ChatSession | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [streamingContent, setStreamingContent] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const streamingRef = useRef('');

  useEffect(() => {
    SessionService.getSessionHistory(sessionId).then(data => {
      setSession(data.session);
      setMessages(data.messages);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setError('Failed to load session history.');
      setLoading(false);
    });
  }, [sessionId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streamingContent]);

  useEffect(() => {
    streamingRef.current = streamingContent;
  }, [streamingContent]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;
    
    const userMsg: Message = { id: `temp-${Date.now()}`, sessionId, role: 'user', content: input, createdAt: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsStreaming(true);
    setStreamingContent('');

    ChatService.streamChat(
      userMsg.content,
      sessionId,
      (token) => setStreamingContent(prev => prev + token),
      () => {
        setIsStreaming(false);
        setMessages(prev => [...prev, { id: `bot-${Date.now()}`, sessionId, role: 'assistant', content: streamingRef.current, createdAt: new Date().toISOString() }]);
        setStreamingContent('');
      },
      (err) => {
        console.error(err);
        setIsStreaming(false);
      }
    );
  };

  if (loading) {
    return (
      <div className="flex flex-col h-[calc(100vh-8rem)]">
        <div className="flex items-center justify-between pb-4 border-b border-border mb-4">
          <div className="h-6 w-1/4 bg-muted animate-pulse" />
          <div className="h-4 w-32 bg-muted animate-pulse" />
        </div>
        <div className="flex-1 space-y-6">
          <div className="h-16 w-3/4 bg-muted animate-pulse self-start" />
          <div className="h-16 w-3/4 bg-muted animate-pulse self-end ml-auto" />
          <div className="h-16 w-3/4 bg-muted animate-pulse self-start" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-8rem)] space-y-4">
        <p className="font-heading text-xl font-bold text-destructive">Session Unavailable</p>
        <p className="font-mono text-sm text-muted-foreground">{error}</p>
        <Button onClick={() => window.location.reload()} className="bg-primary text-primary-foreground font-mono">
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <div className="flex items-center justify-between pb-4 border-b border-border mb-4">
        <h1 className="font-heading text-xl font-bold">{session?.title || 'Chat Session'}</h1>
        <span className="font-mono text-xs text-muted-foreground">ID: {sessionId}</span>
      </div>
      
      <div className="flex-1 overflow-y-auto space-y-6 pr-4 pb-4" ref={scrollRef}>
        {messages.map(msg => (
          <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'assistant' && <div className="w-8 h-8 shrink-0 bg-primary/10 border border-primary/30 flex items-center justify-center"><Bot className="w-4 h-4 text-primary" /></div>}
            
            <div className={`max-w-[80%] p-4 ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-card border border-border'}`}>
              {msg.role === 'user' ? (
                <div className="font-sans whitespace-pre-wrap">{msg.content}</div>
              ) : (
                <div className="prose prose-invert max-w-none font-sans prose-pre:font-mono">
                  <ReactMarkdown rehypePlugins={[rehypeHighlight]}>{msg.content}</ReactMarkdown>
                </div>
              )}
            </div>
            
            {msg.role === 'user' && <div className="w-8 h-8 shrink-0 bg-secondary flex items-center justify-center border border-border"><User className="w-4 h-4 text-secondary-foreground" /></div>}
          </div>
        ))}
        
        {isStreaming && (
          <div className="flex gap-4 justify-start">
            <div className="w-8 h-8 shrink-0 bg-primary/10 border border-primary/30 flex items-center justify-center"><Bot className="w-4 h-4 text-primary" /></div>
            <div className="max-w-[80%] p-4 bg-card border border-border border-l-2 border-l-primary shadow-[0_0_15px_rgba(255,87,34,0.1)]">
              <div className="prose prose-invert max-w-none font-sans prose-pre:font-mono">
                <ReactMarkdown rehypePlugins={[rehypeHighlight]}>{streamingContent + ' ▍'}</ReactMarkdown>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="pt-4 border-t border-border mt-auto">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input 
            type="text" 
            value={input}
            onChange={e => setInput(e.target.value)}
            disabled={isStreaming}
            placeholder="Query your knowledge base..." 
            className="flex-1 bg-input border border-border px-4 py-3 font-mono focus:outline-none focus:border-primary disabled:opacity-50"
          />
          <Button type="submit" disabled={isStreaming || !input.trim()} className="h-auto px-6 rounded-none bg-primary text-primary-foreground hover:bg-primary/90">
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
