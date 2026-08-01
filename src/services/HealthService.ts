import { ApiClient } from './api';

export interface HealthResponse {
  status: string;
  version: string;
  timestamp: string;
  latencyMs: number;
  checks?: {
    api: string;
    database: string;
    qdrant: string;
    storage: string;
    backgroundWorker: string;
    configuration: {
      status: string;
      missingKeys: string[];
    };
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
        timestamp: res?.timestamp || new Date().toISOString(),
        latencyMs,
        checks: res?.checks
      };
    } catch (error) {
      console.warn('Health check failed, returning degraded status:', error);
      return {
        status: 'Offline',
        version: 'Unknown',
        timestamp: new Date().toISOString(),
        latencyMs: Math.round(performance.now() - start),
      };
    }
  }
}
