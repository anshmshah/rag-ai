import { ChatSession, Message } from '@/types/backend';
import { ApiClient } from './api';

export class SessionService {
  static async getSessions(): Promise<ChatSession[]> {
    return ApiClient.get<ChatSession[]>('/sessions');
  }

  static async getSessionHistory(id: string): Promise<{ session: ChatSession; messages: Message[] }> {
    return ApiClient.get<{ session: ChatSession; messages: Message[] }>(`/sessions/${id}`);
  }

  static async createSession(title: string, expiresInDays: number = 30): Promise<ChatSession> {
    return ApiClient.post<ChatSession>('/sessions', { title, expiresInDays });
  }

  static async renameSession(id: string, title: string): Promise<ChatSession> {
    return ApiClient.put<ChatSession>(`/sessions/${id}`, { title });
  }

  static async deleteSession(id: string): Promise<void> {
    return ApiClient.delete<void>(`/sessions/${id}`);
  }
}
