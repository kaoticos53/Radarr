import useApiQuery from 'Helpers/Hooks/useApiQuery';

export interface IndexerOption {
  id: number;
  name: string;
}

export interface TagOption {
  id: number;
  label: string;
}

export interface LanguageOption {
  id: number;
  name: string;
}

export function useIndexerOptions() {
  return useApiQuery<IndexerOption[]>({
    path: '/indexer',
    queryOptions: {
      placeholderData: [],
    },
  });
}

export function useTagOptions() {
  return useApiQuery<TagOption[]>({
    path: '/tag',
    queryOptions: {
      placeholderData: [],
    },
  });
}

export function useLanguageOptions() {
  return useApiQuery<LanguageOption[]>({
    path: '/language',
    queryOptions: {
      placeholderData: [],
    },
  });
}
