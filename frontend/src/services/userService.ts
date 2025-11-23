import api from './api';
import { ApiResponse, User } from '@/types';

export const userService = {
  async getCurrentUser(): Promise<User> {
    const response = await api.get<ApiResponse<User>>('/users/me');
    return response.data.data!;
  },

  async updateProfile(data: { firstName: string; lastName: string; jobTitle?: string }): Promise<User> {
    const response = await api.put<ApiResponse<User>>('/users/me', data);
    return response.data.data!;
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await api.put('/users/me/password', { currentPassword, newPassword });
  },

  async uploadAvatar(file: File): Promise<User> {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post<ApiResponse<User>>('/users/me/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data.data!;
  },

  async completeOnboarding(): Promise<void> {
    await api.post('/users/me/complete-onboarding');
  },

  async deleteAccount(): Promise<void> {
    await api.delete('/users/me');
  },
};
