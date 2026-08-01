export interface User {
  id: string;
  email: string;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: string;
  expiresAt: string;
}

export interface Document {
  id: string;
  fileName: string;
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

export interface DemoDocumentStatus {
  name: string;
  status: string;
}

export interface DemoInitResponse {
  alreadyInitialized: boolean;
  uploaded: number;
  skipped: number;
  failed: number;
  documents: DemoDocumentStatus[];
  suggestedQuestions: string[];
}
