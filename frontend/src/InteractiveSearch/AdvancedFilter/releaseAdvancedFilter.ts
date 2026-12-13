import { filterTypes } from 'Helpers/Props';
import {
  DEFAULT_SEARCH_FILTER,
  SearchFilter,
} from 'Settings/SearchFilters/SearchFilter';
import Release from 'typings/Release';

export interface ReleaseAdvancedFilterState {
  searchText: string;
  isRegex: boolean;
  approvedOnly: boolean;
  freeleechOnly: boolean;
  hideFailed: boolean;
  protocol: string;
  resolutions: number[];
  sources: string[];
  videoCodecs: string[];
  audioCodecs: string[];
  hdrFormats: string[];
  languages: string[];
  indexerIds: number[];
  indexerFlags: string[];
  includeCustomFormats: string[];
  excludeCustomFormats: string[];
  releaseGroup: string;
  edition: string;
  minSizeGb: number | null;
  maxSizeGb: number | null;
  minSeeders: number | null;
  maxAgeDays: number | null;
  minCustomFormatScore: number | null;
}

export interface ReleaseIndexerFacet {
  id: number;
  name: string;
}

export interface ReleaseFilterFacets {
  resolutions: number[];
  sources: string[];
  videoCodecs: string[];
  audioCodecs: string[];
  hdrFormats: string[];
  languages: string[];
  indexers: ReleaseIndexerFacet[];
  indexerFlags: string[];
  customFormats: string[];
}

export interface CustomFilterRulePayload {
  key: string;
  value: string | number | boolean | (string | number)[];
  type: string;
}

export const DEFAULT_ADVANCED_FILTER_STATE: ReleaseAdvancedFilterState = {
  searchText: '',
  isRegex: false,
  approvedOnly: false,
  freeleechOnly: false,
  hideFailed: false,
  protocol: 'all',
  resolutions: [],
  sources: [],
  videoCodecs: [],
  audioCodecs: [],
  hdrFormats: [],
  languages: [],
  indexerIds: [],
  indexerFlags: [],
  includeCustomFormats: [],
  excludeCustomFormats: [],
  releaseGroup: '',
  edition: '',
  minSizeGb: null,
  maxSizeGb: null,
  minSeeders: null,
  maxAgeDays: null,
  minCustomFormatScore: null,
};

const BYTES_PER_GB = 1024 * 1024 * 1024;

export function isValidRegex(pattern: string): boolean {
  if (!pattern) {
    return true;
  }

  try {
    // eslint-disable-next-line no-new
    new RegExp(pattern, 'i');

    return true;
  } catch {
    return false;
  }
}

export function extractReleaseFilterFacets(
  releases: Release[]
): ReleaseFilterFacets {
  const resolutions = new Set<number>();
  const sources = new Set<string>();
  const videoCodecs = new Set<string>();
  const audioCodecs = new Set<string>();
  const hdrFormats = new Set<string>();
  const languages = new Set<string>();
  const indexersMap = new Map<number, string>();
  const indexerFlags = new Set<string>();
  const customFormats = new Set<string>();

  releases.forEach((release) => {
    const resolution =
      release.resolution ?? release.quality?.quality?.resolution ?? 0;

    if (resolution > 0) {
      resolutions.add(resolution);
    }

    const source = release.source ?? release.quality?.quality?.source;

    if (source) {
      sources.add(source);
    }

    if (release.videoCodec) {
      videoCodecs.add(release.videoCodec);
    }

    if (release.audioCodec) {
      audioCodecs.add(release.audioCodec);
    }

    (release.hdrFormats || []).forEach((hdr) => {
      hdrFormats.add(hdr);
    });

    (release.languages || []).forEach((lang) => {
      if (lang.name) {
        languages.add(lang.name);
      }
    });

    if (release.indexerId && release.indexer) {
      indexersMap.set(release.indexerId, release.indexer);
    }

    (release.indexerFlags || []).forEach((flag) => {
      indexerFlags.add(flag);
    });

    (release.customFormats || []).forEach((cf) => {
      if (cf.name) {
        customFormats.add(cf.name);
      }
    });
  });

  const indexers = Array.from(indexersMap.entries())
    .map(([id, name]) => ({ id, name }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return {
    resolutions: Array.from(resolutions).sort((a, b) => b - a),
    sources: Array.from(sources).sort((a, b) => a.localeCompare(b)),
    videoCodecs: Array.from(videoCodecs).sort((a, b) => a.localeCompare(b)),
    audioCodecs: Array.from(audioCodecs).sort((a, b) => a.localeCompare(b)),
    hdrFormats: Array.from(hdrFormats).sort((a, b) => a.localeCompare(b)),
    languages: Array.from(languages).sort((a, b) => a.localeCompare(b)),
    indexers,
    indexerFlags: Array.from(indexerFlags).sort((a, b) => a.localeCompare(b)),
    customFormats: Array.from(customFormats).sort((a, b) => a.localeCompare(b)),
  };
}

export function countActiveAdvancedFilters(
  state: ReleaseAdvancedFilterState
): number {
  let count = 0;

  if (state.searchText.trim()) {
    count += 1;
  }

  if (state.approvedOnly) {
    count += 1;
  }

  if (state.freeleechOnly) {
    count += 1;
  }

  if (state.hideFailed) {
    count += 1;
  }

  if (state.protocol !== 'all') {
    count += 1;
  }

  if (state.resolutions.length > 0) {
    count += 1;
  }

  if (state.sources.length > 0) {
    count += 1;
  }

  if (state.videoCodecs.length > 0) {
    count += 1;
  }

  if (state.audioCodecs.length > 0) {
    count += 1;
  }

  if (state.hdrFormats.length > 0) {
    count += 1;
  }

  if (state.languages.length > 0) {
    count += 1;
  }

  if (state.indexerIds.length > 0) {
    count += 1;
  }

  if (state.indexerFlags.length > 0) {
    count += 1;
  }

  if (state.includeCustomFormats.length > 0) {
    count += 1;
  }

  if (state.excludeCustomFormats.length > 0) {
    count += 1;
  }

  if (state.releaseGroup.trim()) {
    count += 1;
  }

  if (state.edition.trim()) {
    count += 1;
  }

  if (state.minSizeGb != null) {
    count += 1;
  }

  if (state.maxSizeGb != null) {
    count += 1;
  }

  if (state.minSeeders != null) {
    count += 1;
  }

  if (state.maxAgeDays != null) {
    count += 1;
  }

  if (state.minCustomFormatScore != null) {
    count += 1;
  }

  return count;
}

export function applyReleaseAdvancedFilter(
  releases: Release[],
  state: ReleaseAdvancedFilterState
): Release[] {
  const trimmedSearch = state.searchText.trim();
  const trimmedGroup = state.releaseGroup.trim().toLowerCase();
  const trimmedEdition = state.edition.trim().toLowerCase();

  let searchRegex: RegExp | null = null;

  if (trimmedSearch && state.isRegex) {
    if (!isValidRegex(trimmedSearch)) {
      return releases;
    }

    searchRegex = new RegExp(trimmedSearch, 'i');
  }

  const lowerSearch = trimmedSearch.toLowerCase();

  return releases.filter((release) => {
    if (trimmedSearch) {
      const searchableFields = [
        release.title || '',
        release.releaseGroup || '',
        release.edition || '',
      ];

      if (searchRegex) {
        if (!searchableFields.some((f) => searchRegex?.test(f))) {
          return false;
        }
      } else if (
        !searchableFields.some((f) => f.toLowerCase().includes(lowerSearch))
      ) {
        return false;
      }
    }

    if (state.approvedOnly) {
      const isApproved =
        release.approved ?? (release.rejections || []).length === 0;

      if (!isApproved) {
        return false;
      }
    }

    if (state.freeleechOnly) {
      const flags = release.indexerFlags || [];

      if (!flags.some((f) => f.toLowerCase().includes('freeleech'))) {
        return false;
      }
    }

    if (state.hideFailed && release.history?.failed) {
      return false;
    }

    if (state.protocol !== 'all' && release.protocol !== state.protocol) {
      return false;
    }

    if (state.resolutions.length > 0) {
      const resolution =
        release.resolution ?? release.quality?.quality?.resolution ?? 0;

      if (!state.resolutions.includes(resolution)) {
        return false;
      }
    }

    if (state.sources.length > 0) {
      const source = release.source ?? release.quality?.quality?.source ?? '';

      if (!state.sources.includes(source)) {
        return false;
      }
    }

    if (state.videoCodecs.length > 0) {
      if (
        !release.videoCodec ||
        !state.videoCodecs.includes(release.videoCodec)
      ) {
        return false;
      }
    }

    if (state.audioCodecs.length > 0) {
      if (
        !release.audioCodec ||
        !state.audioCodecs.includes(release.audioCodec)
      ) {
        return false;
      }
    }

    if (state.hdrFormats.length > 0) {
      const hdrs = release.hdrFormats || [];

      if (!state.hdrFormats.some((hdr) => hdrs.includes(hdr))) {
        return false;
      }
    }

    if (state.languages.length > 0) {
      const releaseLanguages = (release.languages || []).map((l) => l.name);

      if (!state.languages.some((lang) => releaseLanguages.includes(lang))) {
        return false;
      }
    }

    if (
      state.indexerIds.length > 0 &&
      !state.indexerIds.includes(release.indexerId)
    ) {
      return false;
    }

    if (state.indexerFlags.length > 0) {
      const flags = release.indexerFlags || [];

      if (!state.indexerFlags.some((flag) => flags.includes(flag))) {
        return false;
      }
    }

    const releaseCfNames = (release.customFormats || []).map((cf) => cf.name);

    if (state.includeCustomFormats.length > 0) {
      if (
        !state.includeCustomFormats.some((cf) => releaseCfNames.includes(cf))
      ) {
        return false;
      }
    }

    if (state.excludeCustomFormats.length > 0) {
      if (
        state.excludeCustomFormats.some((cf) => releaseCfNames.includes(cf))
      ) {
        return false;
      }
    }

    if (trimmedGroup) {
      if (!(release.releaseGroup || '').toLowerCase().includes(trimmedGroup)) {
        return false;
      }
    }

    if (trimmedEdition) {
      if (!(release.edition || '').toLowerCase().includes(trimmedEdition)) {
        return false;
      }
    }

    if (
      state.minSizeGb != null &&
      release.size < state.minSizeGb * BYTES_PER_GB
    ) {
      return false;
    }

    if (
      state.maxSizeGb != null &&
      release.size > state.maxSizeGb * BYTES_PER_GB
    ) {
      return false;
    }

    if (state.minSeeders != null && (release.seeders ?? 0) < state.minSeeders) {
      return false;
    }

    if (state.maxAgeDays != null && release.age > state.maxAgeDays) {
      return false;
    }

    if (
      state.minCustomFormatScore != null &&
      release.customFormatScore < state.minCustomFormatScore
    ) {
      return false;
    }

    return true;
  });
}

export function convertAdvancedFilterToCustomFilters(
  state: ReleaseAdvancedFilterState
): CustomFilterRulePayload[] {
  const filters: CustomFilterRulePayload[] = [];
  const trimmedSearch = state.searchText.trim();

  if (trimmedSearch) {
    filters.push({
      key: 'title',
      value: trimmedSearch,
      type: state.isRegex ? filterTypes.REGEX : filterTypes.CONTAINS,
    });
  }

  if (state.approvedOnly) {
    filters.push({
      key: 'approved',
      value: true,
      type: filterTypes.EQUAL,
    });
  }

  if (state.freeleechOnly) {
    filters.push({
      key: 'indexerFlags',
      value: ['G_Freeleech'],
      type: filterTypes.CONTAINS,
    });
  }

  if (state.hideFailed) {
    filters.push({
      key: 'historyFailed',
      value: false,
      type: filterTypes.EQUAL,
    });
  }

  if (state.protocol !== 'all') {
    filters.push({
      key: 'protocol',
      value: [state.protocol],
      type: filterTypes.EQUAL,
    });
  }

  if (state.resolutions.length > 0) {
    filters.push({
      key: 'resolution',
      value: state.resolutions,
      type: filterTypes.EQUAL,
    });
  }

  if (state.sources.length > 0) {
    filters.push({
      key: 'source',
      value: state.sources,
      type: filterTypes.EQUAL,
    });
  }

  if (state.hdrFormats.length > 0) {
    filters.push({
      key: 'hdrFormats',
      value: state.hdrFormats,
      type: filterTypes.CONTAINS,
    });
  }

  if (state.languages.length > 0) {
    filters.push({
      key: 'languages',
      value: state.languages,
      type: filterTypes.CONTAINS,
    });
  }

  if (state.indexerIds.length > 0) {
    filters.push({
      key: 'indexerId',
      value: state.indexerIds,
      type: filterTypes.EQUAL,
    });
  }

  if (state.indexerFlags.length > 0) {
    filters.push({
      key: 'indexerFlags',
      value: state.indexerFlags,
      type: filterTypes.CONTAINS,
    });
  }

  if (state.includeCustomFormats.length > 0) {
    filters.push({
      key: 'customFormats',
      value: state.includeCustomFormats,
      type: filterTypes.CONTAINS,
    });
  }

  if (state.excludeCustomFormats.length > 0) {
    filters.push({
      key: 'customFormats',
      value: state.excludeCustomFormats,
      type: filterTypes.NOT_CONTAINS,
    });
  }

  if (state.releaseGroup.trim()) {
    filters.push({
      key: 'releaseGroup',
      value: state.releaseGroup.trim(),
      type: filterTypes.CONTAINS,
    });
  }

  if (state.edition.trim()) {
    filters.push({
      key: 'edition',
      value: state.edition.trim(),
      type: filterTypes.CONTAINS,
    });
  }

  if (state.minSizeGb != null) {
    filters.push({
      key: 'size',
      value: Math.round(state.minSizeGb * BYTES_PER_GB),
      type: filterTypes.GREATER_THAN_OR_EQUAL,
    });
  }

  if (state.maxSizeGb != null) {
    filters.push({
      key: 'size',
      value: Math.round(state.maxSizeGb * BYTES_PER_GB),
      type: filterTypes.LESS_THAN_OR_EQUAL,
    });
  }

  if (state.minSeeders != null) {
    filters.push({
      key: 'seeders',
      value: state.minSeeders,
      type: filterTypes.GREATER_THAN_OR_EQUAL,
    });
  }

  if (state.maxAgeDays != null) {
    filters.push({
      key: 'age',
      value: state.maxAgeDays,
      type: filterTypes.LESS_THAN_OR_EQUAL,
    });
  }

  if (state.minCustomFormatScore != null) {
    filters.push({
      key: 'customFormatScore',
      value: state.minCustomFormatScore,
      type: filterTypes.GREATER_THAN_OR_EQUAL,
    });
  }

  return filters;
}

export function convertAdvancedFilterToSearchFilter(
  state: ReleaseAdvancedFilterState,
  selectedSearchIndexerIds: number[] = []
): Omit<SearchFilter, 'id'> {
  const trimmedSearch = state.searchText.trim();
  const requiredTerms = trimmedSearch
    ? [state.isRegex ? `/${trimmedSearch}/i` : trimmedSearch]
    : [];

  const mergedIndexerIds = Array.from(
    new Set([...(state.indexerIds || []), ...(selectedSearchIndexerIds || [])])
  );

  return {
    ...DEFAULT_SEARCH_FILTER,
    name: '',
    enabled: true,
    action: 'hide',
    indexerIds: mergedIndexerIds,
    tags: [],
    criteria: {
      ...DEFAULT_SEARCH_FILTER.criteria,
      resolutions: [...state.resolutions],
      sources: [...state.sources],
      videoCodecs: [...state.videoCodecs],
      audioCodecs: [...state.audioCodecs],
      audioChannels: [],
      hdrFormats: [...state.hdrFormats],
      languages: [...state.languages],
      edition: state.edition.trim(),
      releaseGroup: state.releaseGroup.trim(),
      minSizeGb: state.minSizeGb,
      maxSizeGb: state.maxSizeGb,
      minSeeders: state.minSeeders,
      maxAgeDays: state.maxAgeDays,
      protocol:
        state.protocol === 'usenet' || state.protocol === 'torrent'
          ? state.protocol
          : null,
      freeleechOnly: state.freeleechOnly,
      requiredTerms,
      ignoredTerms: [],
    },
  };
}
