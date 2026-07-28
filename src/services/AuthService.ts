import { AuthResponse, RegisterResponse } from '@/types/backend';
import { ApiClient } from './api';
import { useDemoStore } from '@/stores/demoStore';

export class AuthService {
  static async login(email: string, password: string):Promise<AuthResponse> {
    if (useDemoStore.getState().isDemoMode) {
      if (email === 'recruiter@enterprise-saas.com') {
        return new Promise(resolve => setTimeout(() => resolve({ token: 'demo-jwt-token-xyz' }), 500));
      }
      throw new Error('Invalid demo credentials. Use recruiter@enterprise-saas.com');
    }
    return ApiClient.post<AuthResponse>('/auth/login', { email, password });
  }

  static async register(email: string, password: string):Promise<RegisterResponse> {
    if (useDemoStore.getState().isDemoMode) {
      return new Promise(resolve => setTimeout(() => resolve({ id: 'new-user', email }), 500));
    }
    return ApiClient.post<RegisterResponse>('/auth/register', { email, password });
  }
}
