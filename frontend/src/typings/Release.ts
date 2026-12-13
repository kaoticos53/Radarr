import type DownloadProtocol from 'DownloadClient/DownloadProtocol';
import Language from 'Language/Language';
import { QualityModel } from 'Quality/Quality';
import CustomFormat from 'typings/CustomFormat';

interface Release {
  guid: string;
  protocol: DownloadProtocol;
  age: number;
  ageHours: number;
  ageMinutes: number;
  publishDate: string;
  title: string;
  infoUrl: string;
  indexerId: number;
  indexer: string;
  size: number;
  seeders?: number;
  leechers?: number;
  quality: QualityModel;
  languages: Language[];
  customFormats: CustomFormat[];
  customFormatScore: number;
  mappedMovieId?: number;
  indexerFlags: string[];
  approved?: boolean;
  rejected?: boolean;
  temporarilyRejected?: boolean;
  rejections: string[];
  history?: ReleaseHistory;
  releaseGroup?: string;
  edition?: string;
  resolution?: number;
  source?: string;
  videoCodec?: string;
  audioCodec?: string;
  audioChannels?: string;
  hdrFormats?: string[];
  movieRequested: boolean;
  downloadAllowed: boolean;

  isGrabbing?: boolean;
  isGrabbed?: boolean;
  grabError?: string;
}

export interface ReleaseHistory {
  grabbed: string;
  failed: string;
}

export default Release;
