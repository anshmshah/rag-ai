import { API_BASE_URL } from '@/config/env';
import { ApiClient } from './api';
import { Message } from '@/types/backend';
import { AppError, ErrorHandler } from '@/utils/ErrorHandler';

export class ChatService {
  static streamChat(
    question: string, 
    sessionId: string, 
    onToken: (token: string, isFinalMode: boolean) => void, 
    onComplete: (finalOutput: string | null) => void, 
    onError: (err: Error) => void,
    signal?: AbortSignal,
    docId?: string
  ): void {
    const token = ApiClient.token;
    let url = `${API_BASE_URL}/aitest/ask-rag-stream?question=${encodeURIComponent(question)}&sessionId=${sessionId}`;
    if (docId) url += `&doc=${encodeURIComponent(docId)}`;

    fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      signal
    }).then(async response => {
      if (!response.ok) {
        const msg = ErrorHandler.getFriendlyMessage(response.status);
        throw new AppError(`Streaming failed`, msg, response.status);
      }
      
      const reader = response.body?.getReader();
      if (!reader) throw new Error('ReadableStream not supported');

      const decoder = new TextDecoder('utf-8');
      let buffer = '';
      let isFinalMode = false;
      let finalMarkdown = '';
      let isCompleted = false;

      const processLine = (line: string) => {
        if (!line.startsWith('data: ')) return;
        const data = line.slice(6);
        
        if (data === '[DONE]') {
          if (!isCompleted) {
            isCompleted = true;
            onComplete(isFinalMode ? finalMarkdown.trim() : null);
          }
          return;
        }

        if (data === '[FINAL]') {
          isFinalMode = true;
          return;
        }

        if (isFinalMode) {
          finalMarkdown += data + '\n';
        } else {
          onToken(data, false);
        }
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          if (!isCompleted) {
            isCompleted = true;
            onComplete(isFinalMode ? finalMarkdown.trim() : null);
          }
          break;
        }
        
        buffer += decoder.decode(value, { stream: true });
        let newlineIdx;
        while ((newlineIdx = buffer.indexOf('\n')) !== -1) {
          const line = buffer.slice(0, newlineIdx).trim();
          buffer = buffer.slice(newlineIdx + 1);
          if (line) {
            processLine(line);
          }
        }
      }
    }).catch(err => {
      if (err.name === 'AbortError') {
        onComplete(null);
      } else {
        onError(err);
      }
    });
  }

  static async sendGeneralChat(question: string, history: Message[], sessionId?: string): Promise<string> {
    const res = await ApiClient.post<{ answer: string }>('/aitest/chat', { question, history, sessionId });
    return res.answer;
  }
}
