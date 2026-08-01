import { API_BASE_URL } from '@/config/env';
import { AppError, ErrorHandler } from '@/utils/ErrorHandler';
export class ApiClient {
  static get token() {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('token');
    }
    return null;
  }

  static get headers() {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    const t = this.token;
    if (t) {
      headers['Authorization'] = `Bearer ${t}`;
    }
    return headers;
  }

  static async get<T>(path: string): Promise<T> {
    const res = await fetch(`${API_BASE_URL}${path}`, { 
      headers: this.headers,
      cache: 'no-store' // Fix: prevent browser/Next.js from heavily caching API GET responses
    });
    if (!res.ok) {
      const msg = ErrorHandler.getFriendlyMessage(res.status);
      throw new AppError(`HTTP ${res.status}`, msg, res.status);
    }
    return res.json();
  }

  static async post<T>(path: string, body: unknown): Promise<T> {
    const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
    const headers = { ...this.headers };
    if (isFormData) {
      delete headers['Content-Type']; 
    }
    
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers,
      body: isFormData ? (body as FormData) : JSON.stringify(body),
    });
    if (!res.ok) {
      const msg = ErrorHandler.getFriendlyMessage(res.status);
      throw new AppError(`HTTP ${res.status}`, msg, res.status);
    }
    return res.json();
  }

  static async put<T>(path: string, body: unknown): Promise<T> {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method: 'PUT',
      headers: this.headers,
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const msg = ErrorHandler.getFriendlyMessage(res.status);
      throw new AppError(`HTTP ${res.status}`, msg, res.status);
    }
    return res.json();
  }

  static async delete<T>(path: string): Promise<T> {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method: 'DELETE',
      headers: this.headers,
    });
    if (!res.ok) {
      const msg = ErrorHandler.getFriendlyMessage(res.status);
      throw new AppError(`HTTP ${res.status}`, msg, res.status);
    }
    return res.json();
  }
}
