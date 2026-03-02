import type {
  Link,
  CreateLinkData,
  PaginatedLinks,
  ExportCSVResponse,
  APIError,
} from '@/types/link.types';

const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';

class APIClient {
  private async request<T>(
    endpoint: string,
    options?: RequestInit
  ): Promise<T> {
    const url = `${API_URL}${endpoint}`;

    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          ...(options?.body ? { 'Content-Type': 'application/json' } : {}),
          ...options?.headers,
        },
      });

      if (!response.ok) {
        const error: APIError = await response.json();
        throw error;
      }

      // 204 No Content não retorna body
      if (response.status === 204) {
        return undefined as T;
      }

      return await response.json();
    } catch (error) {
      // Se for um erro da API, re-lançar
      if ((error as APIError).statusCode) {
        throw error;
      }

      // Erro de rede ou outro erro
      throw {
        statusCode: 500,
        error: 'Network Error',
        message: 'Não foi possível conectar ao servidor.',
      } as APIError;
    }
  }

  async createLink(data: CreateLinkData): Promise<Link> {
    return this.request<Link>('/api/links', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getLinks(page: number = 1, limit: number = 10): Promise<PaginatedLinks> {
    return this.request<PaginatedLinks>(
      `/api/links?page=${page}&limit=${limit}`
    );
  }

  async getLinkByShortUrl(shortUrl: string): Promise<Link> {
    return this.request<Link>(`/api/links/${shortUrl}`);
  }

  async deleteLink(id: string): Promise<void> {
    return this.request<void>(`/api/links/${id}`, {
      method: 'DELETE',
    });
  }

  async incrementAccess(id: string): Promise<void> {
    return this.request<void>(`/api/links/${id}/access`, {
      method: 'POST',
    });
  }

  async exportLinks(): Promise<ExportCSVResponse> {
    return this.request<ExportCSVResponse>('/api/links/export', {
      method: 'POST',
    });
  }
}

export const api = new APIClient();
