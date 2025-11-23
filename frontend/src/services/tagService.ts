import api from './api';
import { ApiResponse, Tag } from '@/types';

export interface CreateTagRequest {
  name: string;
  color?: string;
}

export interface UpdateTagRequest {
  name?: string;
  color?: string;
}

export const tagService = {
  async getTags(): Promise<Tag[]> {
    const response = await api.get<ApiResponse<Tag[]>>('/tags');
    return response.data.data!;
  },

  async getTag(id: string): Promise<Tag> {
    const response = await api.get<ApiResponse<Tag>>(`/tags/${id}`);
    return response.data.data!;
  },

  async createTag(data: CreateTagRequest): Promise<Tag> {
    const response = await api.post<ApiResponse<Tag>>('/tags', data);
    return response.data.data!;
  },

  async updateTag(id: string, data: UpdateTagRequest): Promise<Tag> {
    const response = await api.put<ApiResponse<Tag>>(`/tags/${id}`, data);
    return response.data.data!;
  },

  async deleteTag(id: string): Promise<void> {
    await api.delete(`/tags/${id}`);
  },
};
