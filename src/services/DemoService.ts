import { DemoInitResponse } from '@/types/backend';
import { ApiClient } from './api';

export class DemoService {
  static async initializeDemo(): Promise<DemoInitResponse> {
    return ApiClient.post<DemoInitResponse>('/demo/initialize', {});
  }
}
