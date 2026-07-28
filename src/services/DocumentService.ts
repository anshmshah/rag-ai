import { Document, IngestStatusResponse } from '@/types/backend';
import { ApiClient } from './api';

export class DocumentService {
  static async getDocuments(): Promise<Document[]> {
    return ApiClient.get<Document[]>('/documents');
  }

  static async uploadDocument(data: FormData): Promise<{ jobId: string, documentId: string }> {
    return ApiClient.post<{ jobId: string, documentId: string }>('/aitest/upload', data);
  }

  static async getIngestStatus(jobId: string): Promise<IngestStatusResponse> {
    return ApiClient.get<IngestStatusResponse>(`/aitest/ingest-status?jobId=${jobId}`);
  }
}
