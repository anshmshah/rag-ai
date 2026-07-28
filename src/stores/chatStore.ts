import { create } from 'zustand';
import { Message } from '@/types/backend';

interface ChatStore {
  activeSessionId: string | null;
  setActiveSessionId: (id: string | null) => void;
  optimisticMessages: Message[];
  addMessage: (msg: Message) => void;
  setMessages: (msgs: Message[]) => void;
  clearMessages: () => void;
  isStreaming: boolean;
  setStreaming: (val: boolean) => void;
  streamingContent: string;
  appendStreamingContent: (content: string) => void;
  clearStreamingContent: () => void;
}

export const useChatStore = create<ChatStore>((set) => ({
  activeSessionId: null,
  setActiveSessionId: (id) => set({ activeSessionId: id }),
  optimisticMessages: [],
  addMessage: (msg) => set((state) => ({ optimisticMessages: [...state.optimisticMessages, msg] })),
  setMessages: (msgs) => set({ optimisticMessages: msgs }),
  clearMessages: () => set({ optimisticMessages: [] }),
  isStreaming: false,
  setStreaming: (val) => set({ isStreaming: val }),
  streamingContent: '',
  appendStreamingContent: (content) => set((state) => ({ streamingContent: state.streamingContent + content })),
  clearStreamingContent: () => set({ streamingContent: '' })
}));
