import { useState, useEffect, useCallback } from 'react';
import { api } from '@/services/api';
import type { Link, CreateLinkData, PaginatedLinks, APIError, APIErrorDetail } from '@/types/link.types';

export function useLinks() {
  const [links, setLinks] = useState<Link[]>([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLinks = useCallback(async (page: number = 1) => {
    setLoading(true);
    setError(null);

    try {
      const data: PaginatedLinks = await api.getLinks(page, pagination.limit);
      setLinks(data.data);
      setPagination({
        total: data.total,
        page: data.page,
        limit: data.limit,
        totalPages: data.totalPages,
      });
    } catch (err) {
      const apiError = err as APIError;
      setError(apiError.message || 'Erro ao carregar links');
    } finally {
      setLoading(false);
    }
  }, [pagination.limit]);

  const createLink = async (data: CreateLinkData): Promise<{ success: boolean; error?: string; fieldErrors?: APIErrorDetail[] }> => {
    try {
      await api.createLink(data);
      await fetchLinks(pagination.page);
      return { success: true };
    } catch (err) {
      const apiError = err as APIError;
      return { success: false, error: apiError.message || 'Erro ao criar link', fieldErrors: apiError.details };
    }
  };

  const deleteLink = async (id: string): Promise<void> => {
    try {
      await api.deleteLink(id);
      // Recarregar a página atual ou voltar para a primeira se ficar vazia
      const newTotal = pagination.total - 1;
      const newTotalPages = Math.ceil(newTotal / pagination.limit);
      const newPage = pagination.page > newTotalPages ? Math.max(1, newTotalPages) : pagination.page;
      await fetchLinks(newPage);
    } catch (err) {
      const apiError = err as APIError;
      throw new Error(apiError.message || 'Erro ao deletar link');
    }
  };

  const exportLinks = async (): Promise<{ success: boolean; url?: string; error?: string }> => {
    try {
      const result = await api.exportLinks();
      return { success: true, url: result.url };
    } catch (err) {
      const apiError = err as APIError;
      return { success: false, error: apiError.message || 'Erro ao exportar links' };
    }
  };

  useEffect(() => {
    fetchLinks(1);
  }, []);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchLinks(pagination.page);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [fetchLinks, pagination.page]);

  return {
    links,
    pagination,
    loading,
    error,
    fetchLinks,
    createLink,
    deleteLink,
    exportLinks,
  };
}
