import { Document, IngestStatusResponse } from '@/types/backend';
import { ApiClient } from './api';
import { API_BASE_URL } from '@/config/env';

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

  static async deleteDocument(id: string): Promise<{ success: boolean; message: string }> {
    return ApiClient.delete<{ success: boolean; message: string }>(`/documents/${id}`);
  }

  static async getDocumentPreviewUrl(id: string): Promise<string> {
    const token = ApiClient.token;
    const res = await fetch(`${API_BASE_URL}/documents/${id}/preview`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) throw new Error('Failed to fetch preview');
    const blob = await res.blob();
    return URL.createObjectURL(blob);
  }

  static async downloadDocument(id: string, fileName: string): Promise<void> {
    const token = ApiClient.token;
    const res = await fetch(`${API_BASE_URL}/documents/${id}/download`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) throw new Error('Failed to download document');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}
