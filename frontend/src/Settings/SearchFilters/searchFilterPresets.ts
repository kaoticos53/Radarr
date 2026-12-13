import { DEFAULT_SEARCH_FILTER, SearchFilter } from './SearchFilter';

export interface SearchFilterPreset {
  id: string;
  labelKey: string;
  filter: Omit<SearchFilter, 'id'>;
}

export const SEARCH_FILTER_PRESETS: SearchFilterPreset[] = [
  {
    id: '4k-hdr-seeded',
    labelKey: 'SearchFilterPreset4kHdr',
    filter: {
      ...DEFAULT_SEARCH_FILTER,
      name: '4K HDR + Seeders',
      enabled: true,
      action: 'hide',
      criteria: {
        ...DEFAULT_SEARCH_FILTER.criteria,
        resolutions: [2160],
        videoCodecs: ['HEVC', 'AV1'],
        hdrFormats: ['Dolby Vision', 'HDR10+', 'HDR10'],
        minSeeders: 5,
      },
    },
  },
  {
    id: 'no-cam-ts',
    labelKey: 'SearchFilterPresetNoCam',
    filter: {
      ...DEFAULT_SEARCH_FILTER,
      name: 'Exclude CAM / TS / XviD',
      enabled: true,
      action: 'hide',
      criteria: {
        ...DEFAULT_SEARCH_FILTER.criteria,
        excludedSources: ['CAM', 'TELESYNC', 'TELECINE', 'WORKPRINT'],
        excludedVideoCodecs: ['XviD', 'DivX'],
      },
    },
  },
  {
    id: 'freeleech-only',
    labelKey: 'SearchFilterPresetFreeleech',
    filter: {
      ...DEFAULT_SEARCH_FILTER,
      name: 'Freeleech Only',
      enabled: true,
      action: 'reject',
      criteria: {
        ...DEFAULT_SEARCH_FILTER.criteria,
        protocol: 'torrent',
        freeleechOnly: true,
      },
    },
  },
  {
    id: 'spanish-1080p-plus',
    labelKey: 'SearchFilterPresetSpanishHd',
    filter: {
      ...DEFAULT_SEARCH_FILTER,
      name: 'Spanish 1080p+',
      enabled: true,
      action: 'hide',
      criteria: {
        ...DEFAULT_SEARCH_FILTER.criteria,
        resolutions: [1080, 2160],
        languages: ['Spanish'],
        excludedSources: ['CAM', 'TELESYNC'],
      },
    },
  },
];
