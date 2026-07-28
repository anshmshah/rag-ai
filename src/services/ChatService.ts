import { API_BASE_URL } from '@/config/env';
import { ApiClient } from './api';
import { useDemoStore } from '@/stores/demoStore';

export class ChatService {
  static streamChat(
    question: string, 
    sessionId: string, 
    onToken: (token: string) => void, 
    onComplete: () => void, 
    onError: (err: any) => void,
    docId?: string
  ): () => void {
    if (useDemoStore.getState().isDemoMode) {
      const fakeResponse = `Based on the latest indexed data, here is an analysis of "${question}". The underlying vector search returned 5 semantic hits which have been reranked via Jina. \n\nThis is a streaming response in Demo Mode to showcase the typing effect without hitting the Groq API. \n\n\`[Citation: Mock_Document.pdf]\``;
      const tokens = fakeResponse.split(' ');
      let idx = 0;
      
      const interval = setInterval(() => {
        if (idx < tokens.length) {
          onToken(tokens[idx] + ' ');
          idx++;
        } else {
          clearInterval(interval);
          onComplete();
        }
      }, 50); // fast typing

      return () => clearInterval(interval);
    }

    const token = ApiClient.token;
    let url = `${API_BASE_URL}/aitest/ask-rag-stream?question=${encodeURIComponent(question)}&sessionId=${sessionId}&access_token=${token}`;
    if (docId) url += `&doc=${encodeURIComponent(docId)}`;

    const eventSource = new EventSource(url);
    
    eventSource.onmessage = (event) => {
      if (event.data === '[DONE]') {
        eventSource.close();
        onComplete();
      } else {
        // Assume backend sends bare text tokens in data payload
        // If it sends JSON, we'd JSON.parse(event.data) here
        onToken(event.data);
      }
    };
    
    eventSource.onerror = (err) => {
      eventSource.close();
      onError(err);
    };

    return () => eventSource.close();
  }
}
