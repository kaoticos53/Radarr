import { useCallback, useEffect, useState } from 'react';
import { CheckInputChanged, InputChanged } from 'typings/inputs';
import {
  DEFAULT_SEARCH_FILTER,
  SearchFilter,
  SearchFilterAction,
} from './SearchFilter';

function toggleListItem<T>(items: T[], value: T): T[] {
  return items.includes(value)
    ? items.filter((item) => item !== value)
    : [...items, value];
}

function parseTermsText(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((term) => term.trim())
    .filter((term) => term.length > 0);
}

function cloneDraft(
  initialFilter?: SearchFilter | Omit<SearchFilter, 'id'> | null
): SearchFilter | Omit<SearchFilter, 'id'> {
  if (!initialFilter) {
    return {
      ...DEFAULT_SEARCH_FILTER,
      criteria: { ...DEFAULT_SEARCH_FILTER.criteria },
      indexerIds: [],
      tags: [],
    };
  }

  return {
    ...initialFilter,
    criteria: {
      ...DEFAULT_SEARCH_FILTER.criteria,
      ...initialFilter.criteria,
      resolutions: [...(initialFilter.criteria.resolutions || [])],
      excludedResolutions: [
        ...(initialFilter.criteria.excludedResolutions || []),
      ],
      sources: [...(initialFilter.criteria.sources || [])],
      excludedSources: [...(initialFilter.criteria.excludedSources || [])],
      videoCodecs: [...(initialFilter.criteria.videoCodecs || [])],
      excludedVideoCodecs: [
        ...(initialFilter.criteria.excludedVideoCodecs || []),
      ],
      audioCodecs: [...(initialFilter.criteria.audioCodecs || [])],
      excludedAudioCodecs: [
        ...(initialFilter.criteria.excludedAudioCodecs || []),
      ],
      audioChannels: [...(initialFilter.criteria.audioChannels || [])],
      hdrFormats: [...(initialFilter.criteria.hdrFormats || [])],
      languages: [...(initialFilter.criteria.languages || [])],
      languageIds: [...(initialFilter.criteria.languageIds || [])],
      excludedReleaseGroups: [
        ...(initialFilter.criteria.excludedReleaseGroups || []),
      ],
      requiredTerms: [...(initialFilter.criteria.requiredTerms || [])],
      requireAllTerms: Boolean(initialFilter.criteria.requireAllTerms),
      ignoredTerms: [...(initialFilter.criteria.ignoredTerms || [])],
    },
    indexerIds: [...(initialFilter.indexerIds || [])],
    tags: [...(initialFilter.tags || [])],
  };
}

type CriteriaArrayKey =
  | 'resolutions'
  | 'excludedResolutions'
  | 'sources'
  | 'excludedSources'
  | 'videoCodecs'
  | 'excludedVideoCodecs'
  | 'audioCodecs'
  | 'excludedAudioCodecs'
  | 'audioChannels'
  | 'hdrFormats'
  | 'languages'
  | 'languageIds';

export function useSearchFilterDraft(
  initialFilter?: SearchFilter | Omit<SearchFilter, 'id'> | null
) {
  const [draft, setDraft] = useState<SearchFilter | Omit<SearchFilter, 'id'>>(
    () => cloneDraft(initialFilter)
  );
  const [requiredTermsText, setRequiredTermsText] = useState(() =>
    (initialFilter?.criteria.requiredTerms || []).join('\n')
  );
  const [ignoredTermsText, setIgnoredTermsText] = useState(() =>
    (initialFilter?.criteria.ignoredTerms || []).join('\n')
  );
  const [excludedReleaseGroupsText, setExcludedReleaseGroupsText] = useState(
    () => (initialFilter?.criteria.excludedReleaseGroups || []).join('\n')
  );

  useEffect(() => {
    setDraft(cloneDraft(initialFilter));
    setRequiredTermsText(
      (initialFilter?.criteria.requiredTerms || []).join('\n')
    );
    setIgnoredTermsText(
      (initialFilter?.criteria.ignoredTerms || []).join('\n')
    );
    setExcludedReleaseGroupsText(
      (initialFilter?.criteria.excludedReleaseGroups || []).join('\n')
    );
  }, [initialFilter]);

  const toggleCriteriaItem = useCallback(
    <K extends CriteriaArrayKey, T>(key: K, value: T) => {
      setDraft((prev) => {
        const current = (prev.criteria[key] || []) as T[];
        return {
          ...prev,
          criteria: {
            ...prev.criteria,
            [key]: toggleListItem(current, value),
          },
        };
      });
    },
    []
  );

  const handleNameChange = useCallback(({ value }: InputChanged<string>) => {
    setDraft((prev) => ({ ...prev, name: value }));
  }, []);

  const handleEnabledChange = useCallback(({ value }: CheckInputChanged) => {
    setDraft((prev) => ({ ...prev, enabled: value }));
  }, []);

  const handleActionChange = useCallback(
    ({ value }: InputChanged<SearchFilterAction>) => {
      setDraft((prev) => ({ ...prev, action: value }));
    },
    []
  );

  const handleProtocolChange = useCallback(
    ({ value }: InputChanged<string>) => {
      setDraft((prev) => ({
        ...prev,
        criteria: {
          ...prev.criteria,
          protocol: value === 'usenet' || value === 'torrent' ? value : null,
        },
      }));
    },
    []
  );

  const handleFreeleechChange = useCallback(({ value }: CheckInputChanged) => {
    setDraft((prev) => ({
      ...prev,
      criteria: { ...prev.criteria, freeleechOnly: value },
    }));
  }, []);

  const handleRequireAllTermsChange = useCallback(
    ({ value }: CheckInputChanged) => {
      setDraft((prev) => ({
        ...prev,
        criteria: { ...prev.criteria, requireAllTerms: value },
      }));
    },
    []
  );

  const handleCriteriaTextChange = useCallback(
    ({ name, value }: InputChanged<string>) => {
      setDraft((prev) => ({
        ...prev,
        criteria: { ...prev.criteria, [name]: value },
      }));
    },
    []
  );

  const handleCriteriaNumberChange = useCallback(
    ({ name, value }: InputChanged<number | null>) => {
      setDraft((prev) => ({
        ...prev,
        criteria: { ...prev.criteria, [name]: value },
      }));
    },
    []
  );

  const handleRequiredTermsChange = useCallback(
    ({ value }: InputChanged<string>) => setRequiredTermsText(value),
    []
  );

  const handleIgnoredTermsChange = useCallback(
    ({ value }: InputChanged<string>) => setIgnoredTermsText(value),
    []
  );

  const handleExcludedReleaseGroupsChange = useCallback(
    ({ value }: InputChanged<string>) => setExcludedReleaseGroupsText(value),
    []
  );

  const handleToggleIndexer = useCallback((indexerId: number) => {
    setDraft((prev) => ({
      ...prev,
      indexerIds: toggleListItem(prev.indexerIds, indexerId),
    }));
  }, []);

  const handleToggleTag = useCallback((tagId: number) => {
    setDraft((prev) => ({
      ...prev,
      tags: toggleListItem(prev.tags, tagId),
    }));
  }, []);

  const buildFilterPayload = useCallback(() => {
    return {
      ...draft,
      name: draft.name.trim(),
      criteria: {
        ...draft.criteria,
        edition: (draft.criteria.edition || '').trim(),
        releaseGroup: (draft.criteria.releaseGroup || '').trim(),
        excludedReleaseGroups: parseTermsText(excludedReleaseGroupsText),
        requiredTerms: parseTermsText(requiredTermsText),
        ignoredTerms: parseTermsText(ignoredTermsText),
      },
    };
  }, [draft, excludedReleaseGroupsText, ignoredTermsText, requiredTermsText]);

  return {
    draft,
    isEditing: 'id' in draft && draft.id > 0,
    requiredTermsText,
    ignoredTermsText,
    excludedReleaseGroupsText,
    buildFilterPayload,
    handleNameChange,
    handleEnabledChange,
    handleActionChange,
    handleProtocolChange,
    handleFreeleechChange,
    handleRequireAllTermsChange,
    handleCriteriaTextChange,
    handleCriteriaNumberChange,
    handleRequiredTermsChange,
    handleIgnoredTermsChange,
    handleExcludedReleaseGroupsChange,
    handleToggleIndexer,
    handleToggleTag,
    handleToggleResolution: useCallback(
      (v: number) => toggleCriteriaItem('resolutions', v),
      [toggleCriteriaItem]
    ),
    handleToggleSource: useCallback(
      (v: string) => toggleCriteriaItem('sources', v),
      [toggleCriteriaItem]
    ),
    handleToggleVideoCodec: useCallback(
      (v: string) => toggleCriteriaItem('videoCodecs', v),
      [toggleCriteriaItem]
    ),
    handleToggleAudioCodec: useCallback(
      (v: string) => toggleCriteriaItem('audioCodecs', v),
      [toggleCriteriaItem]
    ),
    handleToggleAudioChannel: useCallback(
      (v: string) => toggleCriteriaItem('audioChannels', v),
      [toggleCriteriaItem]
    ),
    handleToggleHdrFormat: useCallback(
      (v: string) => toggleCriteriaItem('hdrFormats', v),
      [toggleCriteriaItem]
    ),
    handleToggleLanguage: useCallback(
      (v: string) => toggleCriteriaItem('languages', v),
      [toggleCriteriaItem]
    ),
    handleToggleExcludedResolution: useCallback(
      (v: number) => toggleCriteriaItem('excludedResolutions', v),
      [toggleCriteriaItem]
    ),
    handleToggleExcludedSource: useCallback(
      (v: string) => toggleCriteriaItem('excludedSources', v),
      [toggleCriteriaItem]
    ),
    handleToggleExcludedVideoCodec: useCallback(
      (v: string) => toggleCriteriaItem('excludedVideoCodecs', v),
      [toggleCriteriaItem]
    ),
    handleToggleExcludedAudioCodec: useCallback(
      (v: string) => toggleCriteriaItem('excludedAudioCodecs', v),
      [toggleCriteriaItem]
    ),
  };
}
