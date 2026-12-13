import { useMutation, useQueryClient } from '@tanstack/react-query';
import useApiQuery from 'Helpers/Hooks/useApiQuery';
import {
  SearchFilter,
  SearchFilterImportRequest,
  SearchFilterImportResult,
  SearchFilterTestRequest,
  SearchFilterTestResult,
} from './SearchFilter';

const SEARCH_FILTERS_PATH = '/searchfilter';

function getApiHeaders(): HeadersInit {
  return {
    'Content-Type': 'application/json',
    'X-Api-Key': window.Radarr.apiKey,
  };
}

export function useSearchFilters() {
  return useApiQuery<SearchFilter[]>({
    path: SEARCH_FILTERS_PATH,
    queryOptions: {
      placeholderData: [],
    },
  });
}

export function useSaveSearchFilter() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (filter: SearchFilter | Omit<SearchFilter, 'id'>) => {
      const hasId = 'id' in filter && filter.id > 0;
      const url = hasId
        ? `${window.Radarr.apiRoot}${SEARCH_FILTERS_PATH}/${filter.id}`
        : `${window.Radarr.apiRoot}${SEARCH_FILTERS_PATH}`;

      const response = await fetch(url, {
        method: hasId ? 'PUT' : 'POST',
        headers: getApiHeaders(),
        body: JSON.stringify(filter),
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(
          text || `Failed to save search filter (${response.status})`
        );
      }

      return response.json() as Promise<SearchFilter>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [`${window.Radarr.apiRoot}${SEARCH_FILTERS_PATH}`],
      });
    },
  });
}

export function useDeleteSearchFilter() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = `${window.Radarr.apiRoot}${SEARCH_FILTERS_PATH}/${id}`;
      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          'X-Api-Key': window.Radarr.apiKey,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to delete search filter (${response.status})`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [`${window.Radarr.apiRoot}${SEARCH_FILTERS_PATH}`],
      });
    },
  });
}

export function useTestSearchFilter() {
  return useMutation({
    mutationFn: async (request: SearchFilterTestRequest) => {
      const url = `${window.Radarr.apiRoot}${SEARCH_FILTERS_PATH}/test`;
      const response = await fetch(url, {
        method: 'POST',
        headers: getApiHeaders(),
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(
          text || `Failed to test search filter (${response.status})`
        );
      }

      return response.json() as Promise<SearchFilterTestResult>;
    },
  });
}

export function useImportSearchFilters() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (request: SearchFilterImportRequest) => {
      const url = `${window.Radarr.apiRoot}${SEARCH_FILTERS_PATH}/import`;
      const response = await fetch(url, {
        method: 'POST',
        headers: getApiHeaders(),
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(
          text || `Failed to import search filters (${response.status})`
        );
      }

      return response.json() as Promise<SearchFilterImportResult>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [`${window.Radarr.apiRoot}${SEARCH_FILTERS_PATH}`],
      });
    },
  });
}
