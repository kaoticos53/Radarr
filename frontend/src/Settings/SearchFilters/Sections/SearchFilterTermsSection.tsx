import React, { useMemo } from 'react';
import CheckInput from 'Components/Form/CheckInput';
import TextArea from 'Components/Form/TextArea';
import { CheckInputChanged, InputChanged } from 'typings/inputs';
import translate from 'Utilities/String/translate';
import {
  AUDIO_CODEC_OPTIONS,
  RESOLUTION_OPTIONS,
  SearchFilterCriteria,
  SOURCE_OPTIONS,
  VIDEO_CODEC_OPTIONS,
} from '../SearchFilter';
import ChipSelector from './ChipSelector';
import styles from '../EditSearchFilterModalContent.css';

interface SearchFilterTermsSectionProps {
  criteria: SearchFilterCriteria;
  requiredTermsText: string;
  ignoredTermsText: string;
  excludedReleaseGroupsText: string;
  onRequiredTermsChange: (change: InputChanged<string>) => void;
  onRequireAllTermsChange: (change: CheckInputChanged) => void;
  onIgnoredTermsChange: (change: InputChanged<string>) => void;
  onExcludedReleaseGroupsChange: (change: InputChanged<string>) => void;
  onToggleExcludedResolution: (resolution: number) => void;
  onToggleExcludedSource: (source: string) => void;
  onToggleExcludedVideoCodec: (codec: string) => void;
  onToggleExcludedAudioCodec: (codec: string) => void;
}

function SearchFilterTermsSection({
  criteria,
  requiredTermsText,
  ignoredTermsText,
  excludedReleaseGroupsText,
  onRequiredTermsChange,
  onRequireAllTermsChange,
  onIgnoredTermsChange,
  onExcludedReleaseGroupsChange,
  onToggleExcludedResolution,
  onToggleExcludedSource,
  onToggleExcludedVideoCodec,
  onToggleExcludedAudioCodec,
}: SearchFilterTermsSectionProps) {
  const resolutionOptions = useMemo(
    () => RESOLUTION_OPTIONS.map((res) => ({ value: res, label: `${res}p` })),
    []
  );
  const sourceOptions = useMemo(
    () => SOURCE_OPTIONS.map((value) => ({ value, label: value })),
    []
  );
  const videoCodecOptions = useMemo(
    () => VIDEO_CODEC_OPTIONS.map((value) => ({ value, label: value })),
    []
  );
  const audioCodecOptions = useMemo(
    () => AUDIO_CODEC_OPTIONS.map((value) => ({ value, label: value })),
    []
  );

  return (
    <>
      <div className={styles.section}>
        <div className={styles.grid}>
          <div className={styles.field}>
            <span className={styles.label}>{translate('RequiredTerms')}</span>
            <TextArea
              name="requiredTerms"
              value={requiredTermsText}
              onChange={onRequiredTermsChange}
            />
            <span className={styles.helpText}>
              {translate('SearchFilterTermsHelpText')}
            </span>
            <CheckInput
              name="requireAllTerms"
              value={criteria.requireAllTerms}
              helpText={translate('RequireAllRequiredTerms')}
              onChange={onRequireAllTermsChange}
            />
          </div>

          <div className={styles.field}>
            <span className={styles.label}>{translate('IgnoredTerms')}</span>
            <TextArea
              name="ignoredTerms"
              value={ignoredTermsText}
              onChange={onIgnoredTermsChange}
            />
            <span className={styles.helpText}>
              {translate('SearchFilterTermsHelpText')}
            </span>
          </div>
        </div>
      </div>

      <div className={styles.section}>
        <div className={styles.sectionTitle}>
          {translate('SearchFilterExclusions')}
        </div>

        <ChipSelector
          keyPrefix="excl-res-"
          subLabel={translate('ExcludedResolutions')}
          options={resolutionOptions}
          selectedValues={criteria.excludedResolutions || []}
          onToggle={onToggleExcludedResolution}
        />

        <ChipSelector
          keyPrefix="excl-src-"
          subLabel={translate('ExcludedSources')}
          options={sourceOptions}
          selectedValues={criteria.excludedSources || []}
          onToggle={onToggleExcludedSource}
        />

        <ChipSelector
          keyPrefix="excl-vcodec-"
          subLabel={translate('ExcludedVideoCodecs')}
          options={videoCodecOptions}
          selectedValues={criteria.excludedVideoCodecs || []}
          onToggle={onToggleExcludedVideoCodec}
        />

        <ChipSelector
          keyPrefix="excl-acodec-"
          subLabel={translate('ExcludedAudioCodecs')}
          options={audioCodecOptions}
          selectedValues={criteria.excludedAudioCodecs || []}
          onToggle={onToggleExcludedAudioCodec}
        />

        <div className={styles.field}>
          <span className={styles.label}>
            {translate('ExcludedReleaseGroups')}
          </span>
          <TextArea
            name="excludedReleaseGroups"
            value={excludedReleaseGroupsText}
            onChange={onExcludedReleaseGroupsChange}
          />
          <span className={styles.helpText}>
            {translate('ExcludedReleaseGroupsHelpText')}
          </span>
        </div>
      </div>
    </>
  );
}

export default SearchFilterTermsSection;
