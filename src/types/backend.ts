export interface User {
  id: string;
  email: string;
}

export interface ChatSession {
  id: string;
  userId: string;
  title: string;
  createdAt: string;
  expiresAt: string;
  deletedAt?: string;
}

export interface Document {
  id: string;
  userId: string;
  fileName: string;
  filePath: string;
  uploadedAt: string;
}

export interface Message {
  id: string;
  sessionId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
}

export interface RegisterResponse {
  id: string;
  email: string;
}

export interface IngestStatusResponse {
  jobId: string;
  state: number; // 0=Queued, 1=Processing, 2=Completed, 3=Failed
  completedBatches: number;
  totalBatches: number;
  error?: string;
  createdAt: string;
  startedAt?: string;
  finishedAt?: string;
}
