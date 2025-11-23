import api from './api';
import { ApiResponse, Folder } from '@/types';

export interface CreateFolderRequest {
  name: string;
}

export interface UpdateFolderRequest {
  name: string;
}

export const folderService = {
  async getFolders(): Promise<Folder[]> {
    const response = await api.get<ApiResponse<Folder[]>>('/folders');
    return response.data.data!;
  },

  async getFolder(id: string): Promise<Folder> {
    const response = await api.get<ApiResponse<Folder>>(`/folders/${id}`);
    return response.data.data!;
  },

  async createFolder(data: CreateFolderRequest): Promise<Folder> {
    const response = await api.post<ApiResponse<Folder>>('/folders', data);
    return response.data.data!;
  },

  async updateFolder(id: string, data: UpdateFolderRequest): Promise<Folder> {
    const response = await api.put<ApiResponse<Folder>>(`/folders/${id}`, data);
    return response.data.data!;
  },

  async deleteFolder(id: string): Promise<void> {
    await api.delete(`/folders/${id}`);
  },
};
