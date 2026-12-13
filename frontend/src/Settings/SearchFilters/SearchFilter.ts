export type SearchFilterAction = 'hide' | 'reject';

export interface SearchFilterCriteria {
  resolutions: number[];
  excludedResolutions: number[];
  sources: string[];
  excludedSources: string[];
  videoCodecs: string[];
  excludedVideoCodecs: string[];
  audioCodecs: string[];
  excludedAudioCodecs: string[];
  audioChannels: string[];
  hdrFormats: string[];
  languages: string[];
  languageIds: number[];
  edition?: string;
  releaseGroup?: string;
  excludedReleaseGroups: string[];
  minSizeGb?: number | null;
  maxSizeGb?: number | null;
  minSeeders?: number | null;
  maxAgeDays?: number | null;
  protocol?: 'usenet' | 'torrent' | null;
  freeleechOnly: boolean;
  requiredTerms: string[];
  requireAllTerms: boolean;
  ignoredTerms: string[];
}

export interface SearchFilter {
  id: number;
  name: string;
  enabled: boolean;
  action: SearchFilterAction;
  criteria: SearchFilterCriteria;
  indexerIds: number[];
  tags: number[];
}

export const DEFAULT_SEARCH_FILTER: Omit<SearchFilter, 'id'> = {
  name: '',
  enabled: true,
  action: 'hide',
  criteria: {
    resolutions: [],
    excludedResolutions: [],
    sources: [],
    excludedSources: [],
    videoCodecs: [],
    excludedVideoCodecs: [],
    audioCodecs: [],
    excludedAudioCodecs: [],
    audioChannels: [],
    hdrFormats: [],
    languages: [],
    languageIds: [],
    edition: '',
    releaseGroup: '',
    excludedReleaseGroups: [],
    minSizeGb: null,
    maxSizeGb: null,
    minSeeders: null,
    maxAgeDays: null,
    protocol: null,
    freeleechOnly: false,
    requiredTerms: [],
    requireAllTerms: false,
    ignoredTerms: [],
  },
  indexerIds: [],
  tags: [],
};

export const RESOLUTION_OPTIONS = [2160, 1080, 720, 576, 480];

export const SOURCE_OPTIONS = [
  'BLURAY',
  'WEBDL',
  'WEBRIP',
  'TV',
  'DVD',
  'CAM',
  'TELESYNC',
  'TELECINE',
  'WORKPRINT',
];

export const VIDEO_CODEC_OPTIONS = [
  'AV1',
  'HEVC',
  'H.264',
  'VP9',
  'VC-1',
  'MPEG-2',
  'XviD',
  'DivX',
];

export const AUDIO_CODEC_OPTIONS = [
  'TrueHD Atmos',
  'TrueHD',
  'DTS-X',
  'DTS-HD MA',
  'DTS-HD',
  'DTS',
  'DDP Atmos',
  'DDP',
  'DD',
  'FLAC',
  'PCM',
  'Opus',
  'AAC',
  'MP3',
];

export const AUDIO_CHANNEL_OPTIONS = ['7.1', '5.1', '2.0', '1.0'];

export const HDR_FORMAT_OPTIONS = [
  'Dolby Vision',
  'HDR10+',
  'HDR10',
  'HDR',
  'HLG',
  'SDR',
];

export interface SearchFilterTestRequest {
  filter: SearchFilter | Omit<SearchFilter, 'id'>;
  releaseTitle: string;
  sizeGb?: number | null;
  seeders?: number | null;
  ageDays?: number | null;
  protocol: 'usenet' | 'torrent';
  freeleech: boolean;
  indexerId?: number;
}

export interface SearchFilterTestResult {
  matched: boolean;
  effectiveAction: 'accept' | 'reject' | 'hide' | 'invalid';
  reason?: string | null;
  resolution: number;
  source?: string | null;
  videoCodec?: string | null;
  audioCodec?: string | null;
  audioChannels?: string | null;
  hdrFormats: string[];
  languages: string[];
  edition?: string | null;
  releaseGroup?: string | null;
}

export type SearchFilterImportConflictMode = 'rename' | 'skip' | 'overwrite';

export interface SearchFilterImportRequest {
  filters: Array<SearchFilter | Omit<SearchFilter, 'id'>>;
  conflictResolution: SearchFilterImportConflictMode;
}

export interface SearchFilterImportResult {
  imported: number;
  updated: number;
  skipped: number;
  errors: string[];
  filters: SearchFilter[];
}
