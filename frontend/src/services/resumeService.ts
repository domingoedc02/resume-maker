import api from './api';
import { ApiResponse, Resume, ResumeVersion, PaperSize } from '@/types';

export interface CreateResumeRequest {
  name: string;
  templateId: string;
  paperSize?: PaperSize;
  content?: string;
  sectionOrder?: string;
  hiddenSections?: string;
  folderId?: string;
  tagIds?: string[];
  isComplete?: boolean;
  currentStep?: number;
}

export interface UpdateResumeRequest {
  name?: string;
  templateId?: string;
  paperSize?: PaperSize;
  content?: string;
  sectionOrder?: string;
  hiddenSections?: string;
  folderId?: string;
  tagIds?: string[];
  isComplete?: boolean;
  currentStep?: number;
}

export const resumeService = {
  async getResumes(folderId?: string, tagId?: string): Promise<Resume[]> {
    const params = new URLSearchParams();
    if (folderId) params.append('folderId', folderId);
    if (tagId) params.append('tagId', tagId);

    const response = await api.get<ApiResponse<Resume[]>>(`/resumes?${params.toString()}`);
    return response.data.data!;
  },

  async getResume(id: string): Promise<Resume> {
    const response = await api.get<ApiResponse<Resume>>(`/resumes/${id}`);
    return response.data.data!;
  },

  async createResume(data: CreateResumeRequest): Promise<Resume> {
    const response = await api.post<ApiResponse<Resume>>('/resumes', data);
    return response.data.data!;
  },

  async updateResume(id: string, data: UpdateResumeRequest): Promise<Resume> {
    const response = await api.put<ApiResponse<Resume>>(`/resumes/${id}`, data);
    return response.data.data!;
  },

  async deleteResume(id: string): Promise<void> {
    await api.delete(`/resumes/${id}`);
  },

  async duplicateResume(id: string): Promise<Resume> {
    const response = await api.post<ApiResponse<Resume>>(`/resumes/${id}/duplicate`);
    return response.data.data!;
  },

  async renameResume(id: string, name: string): Promise<Resume> {
    const response = await api.put<ApiResponse<Resume>>(`/resumes/${id}/rename?name=${encodeURIComponent(name)}`);
    return response.data.data!;
  },

  async updateSharing(id: string, isPublic: boolean, slug?: string, allowDownload?: boolean): Promise<Resume> {
    const params = new URLSearchParams();
    params.append('isPublic', String(isPublic));
    if (slug) params.append('slug', slug);
    if (allowDownload !== undefined) params.append('allowDownload', String(allowDownload));

    const response = await api.put<ApiResponse<Resume>>(`/resumes/${id}/sharing?${params.toString()}`);
    return response.data.data!;
  },

  async getPublicResume(slug: string): Promise<Resume> {
    const response = await api.get<ApiResponse<Resume>>(`/public/resumes/${slug}`);
    return response.data.data!;
  },

  async exportPdf(id: string): Promise<Blob> {
    const response = await api.get(`/resumes/${id}/export/pdf`, {
      responseType: 'blob',
    });
    return response.data;
  },

  async exportDocx(id: string): Promise<Blob> {
    const response = await api.get(`/resumes/${id}/export/docx`, {
      responseType: 'blob',
    });
    return response.data;
  },

  downloadBlob(blob: Blob, filename: string): void {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  },

  async importFromPdf(file: File, name?: string): Promise<Resume> {
    const formData = new FormData();
    formData.append('file', file);
    if (name) {
      formData.append('name', name);
    }

    const response = await api.post<ApiResponse<Resume>>('/resumes/import/pdf', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.data!;
  },

  // Version history
  async getVersionHistory(id: string): Promise<ResumeVersion[]> {
    const response = await api.get<ApiResponse<ResumeVersion[]>>(`/resumes/${id}/versions`);
    return response.data.data!;
  },

  async getVersion(id: string, versionNumber: number): Promise<ResumeVersion> {
    const response = await api.get<ApiResponse<ResumeVersion>>(`/resumes/${id}/versions/${versionNumber}`);
    return response.data.data!;
  },

  async restoreVersion(id: string, versionNumber: number): Promise<Resume> {
    const response = await api.post<ApiResponse<Resume>>(`/resumes/${id}/versions/${versionNumber}/restore`);
    return response.data.data!;
  },
};
