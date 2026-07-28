import { Document, IngestStatusResponse } from '@/types/backend';
import { ApiClient } from './api';
import { useDemoStore } from '@/stores/demoStore';
import { mockDocuments } from './mocks';

export class DocumentService {
  static async getDocuments(): Promise<Document[]> {
    if (useDemoStore.getState().isDemoMode) {
      return new Promise(resolve => setTimeout(() => resolve([...mockDocuments]), 400));
    }
    return ApiClient.get<Document[]>('/documents');
  }

  static async uploadDocument(data: FormData): Promise<{ jobId: string }> {
    if (useDemoStore.getState().isDemoMode) {
      // Mock upload flow
      const file = data.get('file') as File;
      if (file) {
        mockDocuments.unshift({
          id: `doc-demo-${Date.now()}`,
          userId: 'demo-user-123',
          fileName: file.name,
          filePath: `/docs/${file.name}`,
          uploadedAt: new Date().toISOString()
        });
      }
      return new Promise(resolve => setTimeout(() => resolve({ jobId: `job-${Date.now()}` }), 1000));
    }
    return ApiClient.post<{ jobId: string }>('/documents', data);
  }

  static async getIngestStatus(jobId: string): Promise<IngestStatusResponse> {
    if (useDemoStore.getState().isDemoMode) {
      // Mock status
      return new Promise(resolve => setTimeout(() => resolve({
        jobId,
        status: 'completed',
        progress: 100
      }), 200));
    }
    return ApiClient.get<IngestStatusResponse>(`/aitest/ingest-status?jobId=${jobId}`);
  }
}
