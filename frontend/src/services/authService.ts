import api from './api';
import { ApiResponse, AuthResponse, LoginForm, RegisterForm } from '@/types';

export const authService = {
  async register(data: RegisterForm): Promise<AuthResponse> {
    const response = await api.post<ApiResponse<AuthResponse>>('/auth/register', data);
    return response.data.data!;
  },

  async login(data: LoginForm): Promise<AuthResponse> {
    const response = await api.post<ApiResponse<AuthResponse>>('/auth/login', data);
    return response.data.data!;
  },

  async verifyEmail(token: string): Promise<void> {
    await api.post('/auth/verify-email', null, { params: { token } });
  },

  async resendVerification(email: string): Promise<void> {
    await api.post('/auth/resend-verification', null, { params: { email } });
  },

  async forgotPassword(email: string): Promise<void> {
    await api.post('/auth/forgot-password', { email });
  },

  async resetPassword(token: string, password: string): Promise<void> {
    await api.post('/auth/reset-password', { token, password });
  },
};
