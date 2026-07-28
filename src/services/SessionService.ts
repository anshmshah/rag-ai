import { ChatSession, Message } from '@/types/backend';
import { ApiClient } from './api';
import { useDemoStore } from '@/stores/demoStore';
import { mockSessions, mockMessages } from './mocks';

export class SessionService {
  static async getSessions(): Promise<ChatSession[]> {
    if (useDemoStore.getState().isDemoMode) {
      return new Promise(resolve => setTimeout(() => resolve([...mockSessions]), 400));
    }
    return ApiClient.get<ChatSession[]>('/sessions');
  }

  static async getSessionHistory(id: string): Promise<{ session: ChatSession; messages: Message[] }> {
    if (useDemoStore.getState().isDemoMode) {
      const session = mockSessions.find(s => s.id === id);
      const messages = mockMessages[id] || [];
      if (!session) throw new Error('Session not found');
      return new Promise(resolve => setTimeout(() => resolve({ session, messages }), 300));
    }
    return ApiClient.get<{ session: ChatSession; messages: Message[] }>(`/sessions/${id}`);
  }

  static async createSession(title: string, expiresInDays: number = 30): Promise<ChatSession> {
    if (useDemoStore.getState().isDemoMode) {
      const newSession: ChatSession = {
        id: `sess-demo-${Date.now()}`,
        userId: 'demo-user-123',
        title,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 86400000 * expiresInDays).toISOString()
      };
      mockSessions.unshift(newSession);
      mockMessages[newSession.id] = [];
      return new Promise(resolve => setTimeout(() => resolve(newSession), 500));
    }
    return ApiClient.post<ChatSession>('/sessions', { title, expiresInDays });
  }

  static async deleteSession(id: string): Promise<void> {
    if (useDemoStore.getState().isDemoMode) {
      const idx = mockSessions.findIndex(s => s.id === id);
      if (idx > -1) mockSessions.splice(idx, 1);
      return new Promise(resolve => setTimeout(() => resolve(), 300));
    }
    return ApiClient.delete<void>(`/sessions/${id}`);
  }
}
