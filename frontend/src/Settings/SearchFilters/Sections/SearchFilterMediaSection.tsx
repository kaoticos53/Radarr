import React, { useMemo } from 'react';
import translate from 'Utilities/String/translate';
import {
  AUDIO_CHANNEL_OPTIONS,
  AUDIO_CODEC_OPTIONS,
  HDR_FORMAT_OPTIONS,
  RESOLUTION_OPTIONS,
  SearchFilterCriteria,
  SOURCE_OPTIONS,
  VIDEO_CODEC_OPTIONS,
} from '../SearchFilter';
import { useLanguageOptions } from '../useSearchFilterOptions';
import ChipSelector from './ChipSelector';
import styles from '../EditSearchFilterModalContent.css';

interface SearchFilterMediaSectionProps {
  criteria: SearchFilterCriteria;
  onToggleResolution: (resolution: number) => void;
  onToggleSource: (source: string) => void;
  onToggleVideoCodec: (codec: string) => void;
  onToggleAudioCodec: (codec: string) => void;
  onToggleAudioChannel: (channel: string) => void;
  onToggleHdrFormat: (hdr: string) => void;
  onToggleLanguage: (language: string) => void;
}

function toStringOptions(values: string[]) {
  return values.map((value) => ({ value, label: value }));
}

function SearchFilterMediaSection({
  criteria,
  onToggleResolution,
  onToggleSource,
  onToggleVideoCodec,
  onToggleAudioCodec,
  onToggleAudioChannel,
  onToggleHdrFormat,
  onToggleLanguage,
}: SearchFilterMediaSectionProps) {
  const { data: languages = [] } = useLanguageOptions();

  const resolutionOptions = useMemo(
    () => RESOLUTION_OPTIONS.map((res) => ({ value: res, label: `${res}p` })),
    []
  );
  const sourceOptions = useMemo(() => toStringOptions(SOURCE_OPTIONS), []);
  const videoCodecOptions = useMemo(
    () => toStringOptions(VIDEO_CODEC_OPTIONS),
    []
  );
  const audioCodecOptions = useMemo(
    () => toStringOptions(AUDIO_CODEC_OPTIONS),
    []
  );
  const audioChannelOptions = useMemo(
    () => toStringOptions(AUDIO_CHANNEL_OPTIONS),
    []
  );
  const hdrOptions = useMemo(() => toStringOptions(HDR_FORMAT_OPTIONS), []);

  const languageOptions = useMemo(
    () =>
      languages
        .map((lang) => lang.name)
        .filter((name) => name !== 'Any' && name !== 'Original')
        .sort((a, b) => a.localeCompare(b))
        .map((name) => ({ value: name, label: name })),
    [languages]
  );

  return (
    <>
      <div className={styles.section}>
        <ChipSelector
          title={translate('Resolution')}
          options={resolutionOptions}
          selectedValues={criteria.resolutions}
          onToggle={onToggleResolution}
        />
      </div>

      <div className={styles.section}>
        <ChipSelector
          title={translate('Source')}
          options={sourceOptions}
          selectedValues={criteria.sources}
          onToggle={onToggleSource}
        />
      </div>

      <div className={styles.section}>
        <ChipSelector
          title={translate('VideoCodec')}
          options={videoCodecOptions}
          selectedValues={criteria.videoCodecs}
          onToggle={onToggleVideoCodec}
        />
      </div>

      <div className={styles.section}>
        <ChipSelector
          title={translate('AudioCodec')}
          options={audioCodecOptions}
          selectedValues={criteria.audioCodecs}
          onToggle={onToggleAudioCodec}
        />
      </div>

      <div className={styles.section}>
        <ChipSelector
          title={translate('AudioChannels')}
          options={audioChannelOptions}
          selectedValues={criteria.audioChannels}
          onToggle={onToggleAudioChannel}
        />
      </div>

      <div className={styles.section}>
        <ChipSelector
          title={translate('HdrFormat')}
          options={hdrOptions}
          selectedValues={criteria.hdrFormats}
          onToggle={onToggleHdrFormat}
        />
      </div>

      {languageOptions.length > 0 ? (
        <div className={styles.section}>
          <ChipSelector
            title={translate('Languages')}
            options={languageOptions}
            selectedValues={criteria.languages}
            onToggle={onToggleLanguage}
          />
        </div>
      ) : null}
    </>
  );
}

export default SearchFilterMediaSection;
