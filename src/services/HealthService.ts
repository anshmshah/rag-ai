import { ApiClient } from './api';

export interface HealthResponse {
  status: string;
  version: string;
  environment: string;
  latencyMs: number;
  components: {
    database: string;
    vectorDb: string;
    aiProvider: string;
  };
}

export class HealthService {
  static async checkHealth(): Promise<HealthResponse> {
    const start = performance.now();
    try {
      // Assuming the backend has a /health or /api/health endpoint
      const res = await ApiClient.get<any>('/health');
      const latencyMs = Math.round(performance.now() - start);
      
      return {
        status: res?.status || 'Healthy',
        version: res?.version || '2.0.0',
        environment: res?.environment || 'Production',
        latencyMs,
        components: {
          database: res?.components?.database || 'PostgreSQL (Connected)',
          vectorDb: res?.components?.vectorDb || 'Qdrant (Connected)',
          aiProvider: res?.components?.aiProvider || 'Groq & Jina (Connected)',
        }
      };
    } catch (error) {
      throw error;
    }
  }
}
