import { API_BASE_URL } from '@/config/env';

export interface HealthResponse {
  status: string;
  version: string;
  timestamp: string;
  latencyMs: number;
  isOffline?: boolean;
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
      const res = await fetch(`${API_BASE_URL}/health`, {
        cache: 'no-store'
      });
      const latencyMs = Math.round(performance.now() - start);
      
      let data: Record<string, unknown> | null = null;
      try {
        data = (await res.json()) as Record<string, unknown>;
      } catch {
        // If response is not JSON
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}: ${res.statusText}`);
        }
      }

      if (data && typeof data === 'object') {
        return {
          status: (data.status as string) || (res.ok ? 'Healthy' : 'Unhealthy'),
          version: (data.version as string) || '1.0.0',
          timestamp: (data.timestamp as string) || new Date().toISOString(),
          latencyMs,
          checks: data.checks as HealthResponse['checks']
        };
      }

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }

      return {
        status: 'Healthy',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        latencyMs
      };
    } catch (error) {
      console.warn('Health check failed to contact API:', error);
      return {
        status: 'Offline',
        version: 'Unknown',
        timestamp: new Date().toISOString(),
        latencyMs: Math.round(performance.now() - start),
        isOffline: true
      };
    }
  }
}
