'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import { ChatService } from '@/services/ChatService';
import { SessionService } from '@/services/SessionService';
import { Message, ChatSession } from '@/types/backend';
import { Send, Loader2, Bot, Copy, Check, StopCircle, RefreshCcw, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ReactMarkdown, { Components } from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import remarkGfm from 'remark-gfm';
import 'highlight.js/styles/github-dark.css';
import { ErrorHandler } from '@/utils/ErrorHandler';
import { useGuidedDemoStore } from '@/stores/guidedDemoStore';
import toast from 'react-hot-toast';

export default function ChatSessionPage() {
  const params = useParams();
  const sessionId = params.id as string;
  
  const [session, setSession] = useState<ChatSession | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [input, setInput] = useState('');
  const [streamingContent, setStreamingContent] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [mode, setMode] = useState<'rag' | 'general'>('rag');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const isScrolledToBottom = useRef(true);

  const {
    isGuidedDemoActive,
    demoSessionId,
    suggestedQuestions,
    completeFirstQuery,
  } = useGuidedDemoStore();

  const isCurrentDemoSession = Boolean(isGuidedDemoActive && demoSessionId && sessionId === demoSessionId);

  useEffect(() => {
    // Reset state immediately on sessionId change to prevent ghost messages
    setLoading(true);
    setError('');
    setSession(null);
    setMessages([]);
    setStreamingContent('');
    setIsStreaming(false);

    const savedMode = localStorage.getItem(`chat-mode-${sessionId}`) as 'rag' | 'general';
    if (savedMode) setMode(savedMode);
    
    SessionService.getSessionHistory(sessionId).then(data => {
      setSession(data.session);
      // Ensure we don't render duplicate message IDs if any exist
      const uniqueMsgs = (data.messages || []).filter((msg, index, self) =>
        index === self.findIndex((t) => t.id === msg.id)
      );
      setMessages(uniqueMsgs);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setError(ErrorHandler.handle(err));
      setLoading(false);
    });

    return () => {
      // Cleanup any active streams if leaving page
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [sessionId]);

  useEffect(() => {
    if (scrollRef.current && isScrolledToBottom.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streamingContent, isStreaming]);

  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
      isScrolledToBottom.current = scrollHeight - scrollTop - clientHeight < 50;
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success('Message copied');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  };

  const handleSelectSuggestedQuestion = (q: string) => {
    setInput(q);
    inputRef.current?.focus();
  };

  const executeSend = async (questionText: string) => {
    if (!questionText.trim() || isStreaming) return;
    
    const userMsg: Message = { id: `temp-${Date.now()}`, sessionId, role: 'user', content: questionText, createdAt: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);
    setIsStreaming(true);
    setStreamingContent('');

    if (mode === 'general') {
      try {
        const historyCopy = [...messages, userMsg];
        const answer = await ChatService.sendGeneralChat(userMsg.content, historyCopy, sessionId);
        setMessages(prev => [...prev, { id: `bot-${Date.now()}`, sessionId, role: 'assistant', content: answer, createdAt: new Date().toISOString() }]);
      } catch (err: unknown) {
        console.error(err);
        setMessages(prev => [...prev, { id: `err-${Date.now()}`, sessionId, role: 'assistant', content: `**Error:** ${ErrorHandler.handle(err)}`, createdAt: new Date().toISOString() }]);
      } finally {
        setIsStreaming(false);
      }
    } else {
      abortControllerRef.current = new AbortController();
      let accumulatedRaw = '';

      ChatService.streamChat(
        userMsg.content,
        sessionId,
        (token, isFinalMode) => {
          if (isFinalMode) {
            setStreamingContent('');
          } else {
            accumulatedRaw += token;
            setStreamingContent(accumulatedRaw);
          }
        },
        (finalOutput) => {
          setIsStreaming(false);
          abortControllerRef.current = null;
          const finalAnswer = finalOutput !== null ? finalOutput : accumulatedRaw;
          if (finalAnswer.trim()) {
            setMessages(prev => [...prev, { id: `bot-${Date.now()}`, sessionId, role: 'assistant', content: finalAnswer, createdAt: new Date().toISOString() }]);
            
            // Successfully finalized real RAG response in demo session
            if (isCurrentDemoSession) {
              completeFirstQuery();
            }
          }
          setStreamingContent('');
        },
        (err) => {
          console.error(err);
          setIsStreaming(false);
          abortControllerRef.current = null;
          if (err.name !== 'AbortError') {
            setMessages(prev => [...prev, { id: `err-${Date.now()}`, sessionId, role: 'assistant', content: `**Streaming Error:** ${ErrorHandler.handle(err)}`, createdAt: new Date().toISOString() }]);
          }
        },
        abortControllerRef.current.signal
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input;
    setInput('');
    await executeSend(text);
  };

  const handleRegenerate = () => {
    if (isStreaming || messages.length === 0) return;
    // Find the last user message
    const lastUserMsg = [...messages].reverse().find(m => m.role === 'user');
    if (lastUserMsg) {
      executeSend(lastUserMsg.content);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col h-[calc(100vh-8rem)]">
        <div className="flex items-center justify-between pb-4 border-b border-border mb-4">
          <div className="h-6 w-1/4 bg-muted animate-pulse" />
          <div className="h-4 w-32 bg-muted animate-pulse" />
        </div>
        <div className="flex-1 space-y-6">
          <div className="h-24 w-3/4 bg-muted animate-pulse self-start" />
          <div className="h-16 w-3/4 bg-muted animate-pulse self-end ml-auto" />
          <div className="h-32 w-3/4 bg-muted animate-pulse self-start" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-8rem)] space-y-4 text-center">
        <p className="font-heading text-xl font-bold text-destructive">Session Unavailable</p>
        <p className="font-mono text-sm text-muted-foreground">{error}</p>
        <Button onClick={() => window.location.reload()} className="bg-primary text-primary-foreground font-mono rounded-lg">
          <RefreshCcw className="w-4 h-4 mr-2" /> Retry
        </Button>
      </div>
    );
  }

  // Custom Markdown Components for premium rendering
  const MarkdownComponents: Components = {
    h1: ({ ...props }) => <h1 className="text-2xl font-heading font-bold mt-6 mb-4 text-primary" {...props} />,
    h2: ({ ...props }) => <h2 className="text-xl font-heading font-semibold mt-5 mb-3 text-primary/90" {...props} />,
    h3: ({ ...props }) => {
      // Special styling for "Sources" header
      if (props.children === 'Sources') {
        return (
          <div className="flex items-center gap-2 mt-8 mb-4 pb-2 border-b border-border/50">
            <span className="bg-primary/20 text-primary px-2 py-1 rounded text-xs font-mono font-bold uppercase tracking-wider">References</span>
          </div>
        );
      }
      return <h3 className="text-lg font-heading font-medium mt-4 mb-2" {...props} />;
    },
    p: ({ ...props }) => <p className="mb-4 leading-relaxed text-foreground/90 last:mb-0" {...props} />,
    ul: ({ ...props }) => <ul className="list-disc pl-6 mb-4 space-y-2 text-foreground/90" {...props} />,
    ol: ({ ...props }) => <ol className="list-decimal pl-6 mb-4 space-y-2 text-foreground/90" {...props} />,
    li: ({ ref, ...props }) => {
      // Style Citations like [Source 1] Document.pdf
      const content = String(props.children);
      if (content.includes('[Source')) {
        return (
          <li className="bg-muted/30 border border-border/50 rounded p-3 mb-2 list-none flex items-start gap-3" ref={ref}>
            <div className="w-5 h-5 mt-0.5 shrink-0 bg-primary/20 text-primary flex items-center justify-center rounded text-xs font-bold font-mono">#</div>
            <div className="text-sm text-foreground/80 font-medium">{props.children}</div>
          </li>
        );
      }
      return <li ref={ref} {...props} />;
    },
    table: ({ ...props }) => (
      <div className="overflow-x-auto my-6 border border-border rounded">
        <table className="w-full text-sm text-left" {...props} />
      </div>
    ),
    th: ({ ...props }) => <th className="bg-muted px-4 py-3 font-heading font-semibold text-foreground/90" {...props} />,
    td: ({ ...props }) => <td className="px-4 py-3 border-t border-border/50 text-foreground/80" {...props} />,
    a: ({ ...props }) => <a className="text-primary hover:underline underline-offset-4 decoration-primary/50" {...props} />,
    code: ({ className, children, ...props }: React.HTMLAttributes<HTMLElement>) => {
      const match = /language-(\w+)/.exec(className || '');
      if (match) {
        return (
          <div className="relative group/code my-4">
            <div className="absolute top-0 right-0 p-2 opacity-0 group-hover/code:opacity-100 group-focus-within/code:opacity-100 transition-opacity z-10">
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(String(children).replace(/\n$/, ''));
                  toast.success('Code copied');
                }}
                className="bg-muted hover:bg-background border border-border p-1.5 rounded text-muted-foreground hover:text-foreground transition-colors shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                title="Copy Code"
                aria-label="Copy Code"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
            <code className={`${className} block overflow-x-auto p-4 rounded bg-[#0d1117] border border-border/50 text-sm`} {...props}>
              {children}
            </code>
          </div>
        );
      }
      return <code className="bg-muted/50 text-primary px-1.5 py-0.5 rounded text-sm font-mono" {...props}>{children}</code>;
    },
    pre: ({ ...props }) => <pre className="m-0 p-0 bg-transparent" {...props} />
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] relative">
      <div className="flex items-center justify-between pb-4 border-b border-border/50 mb-4 shrink-0">
        <div>
          <h1 className="font-heading text-xl font-bold">{session?.title || 'Chat Session'}</h1>
          <div className="flex items-center gap-2 mt-1">
            <span className="font-mono text-xs text-muted-foreground">Mode:</span>
            <button
              onClick={() => {
                const nextMode = mode === 'rag' ? 'general' : 'rag';
                setMode(nextMode);
                localStorage.setItem(`chat-mode-${sessionId}`, nextMode);
              }}
              className="px-2 py-0.5 rounded text-xs font-mono bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 transition-colors cursor-pointer"
              title="Click to toggle between Document RAG and General Chat"
            >
              {mode === 'rag' ? 'Document RAG' : 'General Chat'} (switch)
            </button>
          </div>
        </div>
        <span className="font-mono text-xs text-muted-foreground opacity-50 hidden md:inline-block">ID: {sessionId}</span>
      </div>
      
      <div 
        className="flex-1 overflow-y-auto space-y-8 pr-4 pb-12 overscroll-contain" 
        ref={scrollRef} 
        onScroll={handleScroll}
        role="log"
        aria-live="polite"
        aria-label="Conversation messages"
      >
        {messages.length === 0 && !isStreaming && (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-6 max-w-xl mx-auto py-8">
            <div className="p-4 bg-primary/10 rounded-2xl">
              <Bot className="w-12 h-12 text-primary" />
            </div>
            <div>
              <h2 className="font-heading text-2xl font-bold">
                {isCurrentDemoSession ? "Guided Demo Knowledge Base Ready" : "Ready to assist"}
              </h2>
              <p className="font-mono text-sm text-muted-foreground mt-1">
                {isCurrentDemoSession
                  ? "Select a suggested question below or type your own to test real RAG streaming:"
                  : mode === 'rag' 
                    ? 'Start asking questions about your uploaded documents.' 
                    : 'Start a general AI conversation.'}
              </p>
            </div>

            {isCurrentDemoSession && suggestedQuestions.length > 0 && (
              <div className="w-full space-y-2 pt-2">
                <div className="text-xs font-mono text-muted-foreground uppercase tracking-wider flex items-center justify-center gap-1.5 mb-3">
                  <Sparkles className="w-3.5 h-3.5 text-primary" />
                  <span>Suggested Knowledge Questions</span>
                </div>
                <div className="flex flex-col gap-2">
                  {suggestedQuestions.map((q, i) => (
                    <button
                      key={i}
                      onClick={() => handleSelectSuggestedQuestion(q)}
                      className="w-full p-3.5 bg-card hover:bg-primary/5 border border-border/60 hover:border-primary/50 text-left text-sm font-sans text-foreground rounded-xl transition-all shadow-sm flex items-center justify-between group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <span className="leading-snug">{q}</span>
                      <span className="text-xs font-mono text-primary opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity ml-2 shrink-0">
                        Use Prompt →
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {messages.map((msg, index) => (
          <div key={`${msg.id}-${index}`} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'} group mb-8`}>
            {msg.role === 'assistant' && (
              <div className="w-8 h-8 shrink-0 bg-primary/10 border border-primary/20 flex items-center justify-center mt-1 rounded-lg shadow-sm" aria-hidden="true">
                <Bot className="w-4 h-4 text-primary" />
              </div>
            )}
            
            <div className={`relative max-w-[90%] md:max-w-[80%] p-5 rounded-2xl ${msg.role === 'user' ? 'bg-primary text-primary-foreground shadow-sm rounded-br-sm' : 'bg-card border border-border/50 shadow-sm rounded-bl-sm'}`}>
              {msg.role === 'user' ? (
                <div className="font-sans whitespace-pre-wrap text-[15px] leading-relaxed">{msg.content}</div>
              ) : (
                <div className="font-sans text-[15px] max-w-none">
                  <ReactMarkdown components={MarkdownComponents} remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>{msg.content}</ReactMarkdown>
                </div>
              )}

              {/* Actions for Assistant */}
              {msg.role === 'assistant' && (
                <div className="absolute -bottom-10 right-0 flex items-center gap-2 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
                  {index === messages.length - 1 && !isStreaming && (
                    <button 
                      onClick={handleRegenerate}
                      className="flex items-center gap-1.5 px-2.5 py-1.5 bg-card border border-border rounded-lg text-xs font-mono text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      title="Regenerate response"
                      aria-label="Regenerate response"
                    >
                      <RefreshCcw className="w-3.5 h-3.5" /> Regenerate
                    </button>
                  )}
                  <button 
                    onClick={() => handleCopy(msg.content, msg.id)}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 bg-card border border-border rounded-lg text-xs font-mono text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    aria-label={copiedId === msg.id ? 'Copied' : 'Copy message'}
                  >
                    {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedId === msg.id ? 'Copied' : 'Copy'}
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
        
        {isStreaming && (
          <div className="flex gap-4 justify-start group mb-8">
            <div className="w-8 h-8 shrink-0 bg-primary/10 border border-primary/20 flex items-center justify-center mt-1 rounded-lg shadow-sm" aria-hidden="true">
              <Bot className="w-4 h-4 text-primary animate-pulse" />
            </div>
            <div className="max-w-[90%] md:max-w-[80%] p-5 bg-card border border-border/50 border-l-2 border-l-primary shadow-lg rounded-2xl rounded-bl-sm relative">
              {mode === 'rag' && (
                <div className="flex items-center gap-2 mb-3 pb-2 border-b border-border/40 text-xs font-mono text-primary/90">
                  <span className="w-2 h-2 rounded-full bg-primary animate-pulse shrink-0" />
                  <span>This answer is being grounded through Docentra&apos;s retrieval → reranking → generation pipeline.</span>
                </div>
              )}
              <div className="font-sans text-[15px] max-w-none">
                {streamingContent ? (
                  <ReactMarkdown components={MarkdownComponents} remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>{streamingContent + ' ▍'}</ReactMarkdown>
                ) : (
                  <span className="flex items-center gap-2 text-muted-foreground font-mono text-sm" role="status" aria-live="polite">
                    <Loader2 className="w-4 h-4 animate-spin text-primary" /> Grounding response...
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="absolute bottom-0 left-0 right-0 pt-4 bg-background border-t border-border/50 mt-auto">
        {isStreaming && (
          <div className="absolute -top-10 left-1/2 -translate-x-1/2 flex justify-center">
             <button 
               onClick={handleStop} 
               className="flex items-center gap-2 px-4 py-1.5 bg-card border border-border/50 text-xs font-mono hover:bg-muted transition-colors shadow-lg rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
             >
                <StopCircle className="w-4 h-4 text-destructive" /> Stop Generation
             </button>
          </div>
        )}
        <form onSubmit={handleSubmit} className="flex gap-2 pb-2">
          <input 
            ref={inputRef}
            type="text" 
            value={input}
            onChange={e => setInput(e.target.value)}
            disabled={isStreaming}
            placeholder={mode === 'rag' ? "Query your knowledge base..." : "Ask the AI anything..."} 
            aria-label={mode === 'rag' ? "Query your knowledge base" : "Ask the AI anything"}
            className="flex-1 bg-input border border-border/50 px-5 py-3.5 font-sans rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50 transition-colors"
            autoFocus
          />
          <Button 
            type="submit" 
            disabled={isStreaming || !input.trim()} 
            aria-label="Send query"
            className="h-auto px-8 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
