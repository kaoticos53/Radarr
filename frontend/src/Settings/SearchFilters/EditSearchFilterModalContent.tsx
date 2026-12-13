import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AppState from 'App/State/AppState';
import Alert from 'Components/Alert';
import CheckInput from 'Components/Form/CheckInput';
import NumberInput from 'Components/Form/NumberInput';
import SelectInput, { SelectInputOption } from 'Components/Form/SelectInput';
import TextArea from 'Components/Form/TextArea';
import TextInput from 'Components/Form/TextInput';
import Button from 'Components/Link/Button';
import SpinnerButton from 'Components/Link/SpinnerButton';
import ModalBody from 'Components/Modal/ModalBody';
import ModalContent from 'Components/Modal/ModalContent';
import ModalFooter from 'Components/Modal/ModalFooter';
import ModalHeader from 'Components/Modal/ModalHeader';
import { kinds, sizes } from 'Helpers/Props';
import { fetchIndexers, fetchLanguages } from 'Store/Actions/settingsActions';
import { fetchTags } from 'Store/Actions/tagActions';
import { CheckInputChanged, InputChanged } from 'typings/inputs';
import translate from 'Utilities/String/translate';
import {
  AUDIO_CHANNEL_OPTIONS,
  AUDIO_CODEC_OPTIONS,
  DEFAULT_SEARCH_FILTER,
  HDR_FORMAT_OPTIONS,
  RESOLUTION_OPTIONS,
  SearchFilter,
  SearchFilterAction,
  SOURCE_OPTIONS,
  VIDEO_CODEC_OPTIONS,
} from './SearchFilter';
import { useTestSearchFilter } from './useSearchFilters';
import styles from './EditSearchFilterModalContent.css';

interface EditSearchFilterModalContentProps {
  initialFilter?: SearchFilter | Omit<SearchFilter, 'id'> | null;
  isSaving: boolean;
  saveError?: string | null;
  onSave: (filter: SearchFilter | Omit<SearchFilter, 'id'>) => void;
  onModalClose: () => void;
}

interface ChipButtonProps<T extends string | number> {
  value: T;
  label: string;
  isSelected: boolean;
  onToggle: (value: T) => void;
}

function ChipButton<T extends string | number>({
  value,
  label,
  isSelected,
  onToggle,
}: ChipButtonProps<T>) {
  const handleClick = useCallback(() => {
    onToggle(value);
  }, [onToggle, value]);

  return (
    <button
      type="button"
      className={isSelected ? styles.chipSelected : styles.chip}
      onClick={handleClick}
    >
      {label}
    </button>
  );
}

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

function EditSearchFilterModalContent({
  initialFilter,
  isSaving,
  saveError,
  onSave,
  onModalClose,
}: EditSearchFilterModalContentProps) {
  const dispatch = useDispatch();

  const indexersState = useSelector(
    (state: AppState) => state.settings.indexers
  );
  const languagesState = useSelector(
    (state: AppState) => state.settings.languages
  );
  const tagsState = useSelector((state: AppState) => state.tags);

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

  const testMutation = useTestSearchFilter();
  const [isTestExpanded, setIsTestExpanded] = useState(false);
  const [testTitle, setTestTitle] = useState(
    'Movie.2024.2160p.UHD.BluRay.DoVi.HEVC.TrueHD.7.1-GRP'
  );
  const [testSizeGb, setTestSizeGb] = useState<number | null>(10);
  const [testSeeders, setTestSeeders] = useState<number | null>(10);
  const [testAgeDays, setTestAgeDays] = useState<number | null>(1);
  const [testProtocol, setTestProtocol] = useState<'usenet' | 'torrent'>(
    'torrent'
  );
  const [testFreeleech, setTestFreeleech] = useState(false);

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
    testMutation.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFilter]);

  useEffect(() => {
    if (!indexersState.isPopulated && !indexersState.isFetching) {
      dispatch(fetchIndexers());
    }

    if (!languagesState.isPopulated && !languagesState.isFetching) {
      dispatch(fetchLanguages());
    }

    if (!tagsState.isPopulated && !tagsState.isFetching) {
      dispatch(fetchTags());
    }
  }, [
    dispatch,
    indexersState.isFetching,
    indexersState.isPopulated,
    languagesState.isFetching,
    languagesState.isPopulated,
    tagsState.isFetching,
    tagsState.isPopulated,
  ]);

  const isEditing = 'id' in draft && draft.id > 0;

  const actionOptions: SelectInputOption[] = useMemo(
    () => [
      { key: 'hide', value: () => translate('SearchFilterActionHide') },
      { key: 'reject', value: () => translate('SearchFilterActionReject') },
    ],
    []
  );

  const protocolOptions: SelectInputOption[] = useMemo(
    () => [
      { key: 'any', value: () => translate('AnyProtocol') },
      { key: 'usenet', value: 'Usenet' },
      { key: 'torrent', value: 'Torrent' },
    ],
    []
  );

  const languageNames = useMemo(
    () =>
      languagesState.items
        .map((lang) => lang.name)
        .filter((name) => name !== 'Any' && name !== 'Original')
        .sort((a, b) => a.localeCompare(b)),
    [languagesState.items]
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
    ({ value }: InputChanged<string>) => {
      setRequiredTermsText(value);
    },
    []
  );

  const handleIgnoredTermsChange = useCallback(
    ({ value }: InputChanged<string>) => {
      setIgnoredTermsText(value);
    },
    []
  );

  const handleToggleResolution = useCallback((res: number) => {
    setDraft((prev) => ({
      ...prev,
      criteria: {
        ...prev.criteria,
        resolutions: toggleListItem(prev.criteria.resolutions, res),
      },
    }));
  }, []);

  const handleToggleSource = useCallback((source: string) => {
    setDraft((prev) => ({
      ...prev,
      criteria: {
        ...prev.criteria,
        sources: toggleListItem(prev.criteria.sources, source),
      },
    }));
  }, []);

  const handleToggleVideoCodec = useCallback((codec: string) => {
    setDraft((prev) => ({
      ...prev,
      criteria: {
        ...prev.criteria,
        videoCodecs: toggleListItem(prev.criteria.videoCodecs, codec),
      },
    }));
  }, []);

  const handleToggleAudioCodec = useCallback((codec: string) => {
    setDraft((prev) => ({
      ...prev,
      criteria: {
        ...prev.criteria,
        audioCodecs: toggleListItem(prev.criteria.audioCodecs, codec),
      },
    }));
  }, []);

  const handleToggleAudioChannel = useCallback((channel: string) => {
    setDraft((prev) => ({
      ...prev,
      criteria: {
        ...prev.criteria,
        audioChannels: toggleListItem(prev.criteria.audioChannels, channel),
      },
    }));
  }, []);

  const handleToggleHdrFormat = useCallback((hdr: string) => {
    setDraft((prev) => ({
      ...prev,
      criteria: {
        ...prev.criteria,
        hdrFormats: toggleListItem(prev.criteria.hdrFormats, hdr),
      },
    }));
  }, []);

  const handleToggleLanguage = useCallback((lang: string) => {
    setDraft((prev) => ({
      ...prev,
      criteria: {
        ...prev.criteria,
        languages: toggleListItem(prev.criteria.languages, lang),
      },
    }));
  }, []);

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

  const handleRequireAllTermsChange = useCallback(
    ({ value }: CheckInputChanged) => {
      setDraft((prev) => ({
        ...prev,
        criteria: { ...prev.criteria, requireAllTerms: value },
      }));
    },
    []
  );

  const handleToggleExcludedResolution = useCallback((res: number) => {
    setDraft((prev) => ({
      ...prev,
      criteria: {
        ...prev.criteria,
        excludedResolutions: toggleListItem(
          prev.criteria.excludedResolutions || [],
          res
        ),
      },
    }));
  }, []);

  const handleToggleExcludedSource = useCallback((source: string) => {
    setDraft((prev) => ({
      ...prev,
      criteria: {
        ...prev.criteria,
        excludedSources: toggleListItem(
          prev.criteria.excludedSources || [],
          source
        ),
      },
    }));
  }, []);

  const handleToggleExcludedVideoCodec = useCallback((codec: string) => {
    setDraft((prev) => ({
      ...prev,
      criteria: {
        ...prev.criteria,
        excludedVideoCodecs: toggleListItem(
          prev.criteria.excludedVideoCodecs || [],
          codec
        ),
      },
    }));
  }, []);

  const handleToggleExcludedAudioCodec = useCallback((codec: string) => {
    setDraft((prev) => ({
      ...prev,
      criteria: {
        ...prev.criteria,
        excludedAudioCodecs: toggleListItem(
          prev.criteria.excludedAudioCodecs || [],
          codec
        ),
      },
    }));
  }, []);

  const handleExcludedReleaseGroupsChange = useCallback(
    ({ value }: InputChanged<string>) => {
      setExcludedReleaseGroupsText(value);
    },
    []
  );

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

  const handleSavePress = useCallback(() => {
    onSave(buildFilterPayload());
  }, [buildFilterPayload, onSave]);

  const handleToggleTestExpanded = useCallback(() => {
    setIsTestExpanded((prev) => !prev);
  }, []);

  const handleTestTitleChange = useCallback(
    ({ value }: InputChanged<string>) => {
      setTestTitle(value);
    },
    []
  );

  const handleTestSizeChange = useCallback(
    ({ value }: InputChanged<number | null>) => {
      setTestSizeGb(value);
    },
    []
  );

  const handleTestSeedersChange = useCallback(
    ({ value }: InputChanged<number | null>) => {
      setTestSeeders(value);
    },
    []
  );

  const handleTestAgeChange = useCallback(
    ({ value }: InputChanged<number | null>) => {
      setTestAgeDays(value);
    },
    []
  );

  const handleTestProtocolChange = useCallback(
    ({ value }: InputChanged<string>) => {
      setTestProtocol(value === 'usenet' ? 'usenet' : 'torrent');
    },
    []
  );

  const handleTestFreeleechChange = useCallback(
    ({ value }: CheckInputChanged) => {
      setTestFreeleech(value);
    },
    []
  );

  const handleTestPress = useCallback(() => {
    if (!testTitle.trim()) {
      return;
    }

    testMutation.mutate({
      filter: buildFilterPayload(),
      releaseTitle: testTitle.trim(),
      sizeGb: testSizeGb,
      seeders: testSeeders,
      ageDays: testAgeDays,
      protocol: testProtocol,
      freeleech: testFreeleech,
      indexerId: draft.indexerIds[0] || 0,
    });
  }, [
    buildFilterPayload,
    draft.indexerIds,
    testAgeDays,
    testFreeleech,
    testMutation,
    testProtocol,
    testSeeders,
    testSizeGb,
    testTitle,
  ]);

  const testProtocolOptions: SelectInputOption[] = useMemo(
    () => [
      { key: 'torrent', value: 'Torrent' },
      { key: 'usenet', value: 'Usenet' },
    ],
    []
  );

  const testResultKind = useMemo(() => {
    if (!testMutation.data) {
      return kinds.INFO;
    }

    switch (testMutation.data.effectiveAction) {
      case 'accept':
        return kinds.SUCCESS;
      case 'reject':
        return kinds.WARNING;
      default:
        return kinds.DANGER;
    }
  }, [testMutation.data]);

  const testResultTitle = useMemo(() => {
    if (!testMutation.data) {
      return '';
    }

    switch (testMutation.data.effectiveAction) {
      case 'accept':
        return translate('SearchFilterTestAccepted');
      case 'reject':
        return translate('SearchFilterTestRejected');
      case 'hide':
        return translate('SearchFilterTestHidden');
      default:
        return translate('SearchFilterTestInvalid');
    }
  }, [testMutation.data]);

  return (
    <ModalContent onModalClose={onModalClose}>
      <ModalHeader>
        {isEditing
          ? translate('EditSearchFilter')
          : translate('AddSearchFilter')}
      </ModalHeader>

      <ModalBody>
        {saveError ? (
          <Alert kind={kinds.DANGER} className={styles.errorAlert}>
            {saveError}
          </Alert>
        ) : null}

        <div className={styles.grid}>
          <div className={styles.field}>
            <span className={styles.label}>{translate('Name')}</span>
            <TextInput
              name="name"
              value={draft.name}
              onChange={handleNameChange}
            />
          </div>

          <div className={styles.field}>
            <span className={styles.label}>
              {translate('SearchFilterAction')}
            </span>
            <SelectInput
              name="action"
              value={draft.action}
              values={actionOptions}
              onChange={handleActionChange}
            />
          </div>

          <div className={styles.field}>
            <span className={styles.label}>{translate('Enabled')}</span>
            <CheckInput
              name="enabled"
              value={draft.enabled}
              onChange={handleEnabledChange}
            />
          </div>
        </div>

        <div className={styles.section}>
          <div className={styles.sectionTitle}>{translate('Resolution')}</div>
          <div className={styles.chipList}>
            {RESOLUTION_OPTIONS.map((res) => (
              <ChipButton
                key={res}
                value={res}
                label={`${res}p`}
                isSelected={draft.criteria.resolutions.includes(res)}
                onToggle={handleToggleResolution}
              />
            ))}
          </div>
        </div>

        <div className={styles.section}>
          <div className={styles.sectionTitle}>{translate('Source')}</div>
          <div className={styles.chipList}>
            {SOURCE_OPTIONS.map((src) => (
              <ChipButton
                key={src}
                value={src}
                label={src}
                isSelected={draft.criteria.sources.includes(src)}
                onToggle={handleToggleSource}
              />
            ))}
          </div>
        </div>

        <div className={styles.section}>
          <div className={styles.sectionTitle}>{translate('VideoCodec')}</div>
          <div className={styles.chipList}>
            {VIDEO_CODEC_OPTIONS.map((codec) => (
              <ChipButton
                key={codec}
                value={codec}
                label={codec}
                isSelected={draft.criteria.videoCodecs.includes(codec)}
                onToggle={handleToggleVideoCodec}
              />
            ))}
          </div>
        </div>

        <div className={styles.section}>
          <div className={styles.sectionTitle}>{translate('AudioCodec')}</div>
          <div className={styles.chipList}>
            {AUDIO_CODEC_OPTIONS.map((codec) => (
              <ChipButton
                key={codec}
                value={codec}
                label={codec}
                isSelected={draft.criteria.audioCodecs.includes(codec)}
                onToggle={handleToggleAudioCodec}
              />
            ))}
          </div>
        </div>

        <div className={styles.section}>
          <div className={styles.sectionTitle}>
            {translate('AudioChannels')}
          </div>
          <div className={styles.chipList}>
            {AUDIO_CHANNEL_OPTIONS.map((channel) => (
              <ChipButton
                key={channel}
                value={channel}
                label={channel}
                isSelected={draft.criteria.audioChannels.includes(channel)}
                onToggle={handleToggleAudioChannel}
              />
            ))}
          </div>
        </div>

        <div className={styles.section}>
          <div className={styles.sectionTitle}>{translate('HdrFormat')}</div>
          <div className={styles.chipList}>
            {HDR_FORMAT_OPTIONS.map((hdr) => (
              <ChipButton
                key={hdr}
                value={hdr}
                label={hdr}
                isSelected={draft.criteria.hdrFormats.includes(hdr)}
                onToggle={handleToggleHdrFormat}
              />
            ))}
          </div>
        </div>

        {languageNames.length > 0 ? (
          <div className={styles.section}>
            <div className={styles.sectionTitle}>{translate('Languages')}</div>
            <div className={styles.chipList}>
              {languageNames.map((lang) => (
                <ChipButton
                  key={lang}
                  value={lang}
                  label={lang}
                  isSelected={draft.criteria.languages.includes(lang)}
                  onToggle={handleToggleLanguage}
                />
              ))}
            </div>
          </div>
        ) : null}

        <div className={styles.section}>
          <div className={styles.grid}>
            <div className={styles.field}>
              <span className={styles.label}>{translate('Edition')}</span>
              <TextInput
                name="edition"
                value={draft.criteria.edition || ''}
                onChange={handleCriteriaTextChange}
              />
            </div>

            <div className={styles.field}>
              <span className={styles.label}>{translate('ReleaseGroup')}</span>
              <TextInput
                name="releaseGroup"
                value={draft.criteria.releaseGroup || ''}
                onChange={handleCriteriaTextChange}
              />
            </div>

            <div className={styles.field}>
              <span className={styles.label}>{translate('Protocol')}</span>
              <SelectInput
                name="protocol"
                value={draft.criteria.protocol || 'any'}
                values={protocolOptions}
                onChange={handleProtocolChange}
              />
            </div>

            <div className={styles.field}>
              <span className={styles.label}>{translate('FreeleechOnly')}</span>
              <CheckInput
                name="freeleechOnly"
                value={draft.criteria.freeleechOnly}
                onChange={handleFreeleechChange}
              />
            </div>

            <div className={styles.field}>
              <span className={styles.label}>{translate('MinSizeGb')}</span>
              <NumberInput
                name="minSizeGb"
                value={draft.criteria.minSizeGb}
                isFloat={true}
                min={0}
                onChange={handleCriteriaNumberChange}
              />
            </div>

            <div className={styles.field}>
              <span className={styles.label}>{translate('MaxSizeGb')}</span>
              <NumberInput
                name="maxSizeGb"
                value={draft.criteria.maxSizeGb}
                isFloat={true}
                min={0}
                onChange={handleCriteriaNumberChange}
              />
            </div>

            <div className={styles.field}>
              <span className={styles.label}>{translate('MinSeeders')}</span>
              <NumberInput
                name="minSeeders"
                value={draft.criteria.minSeeders}
                min={0}
                onChange={handleCriteriaNumberChange}
              />
            </div>

            <div className={styles.field}>
              <span className={styles.label}>{translate('MaxAgeDays')}</span>
              <NumberInput
                name="maxAgeDays"
                value={draft.criteria.maxAgeDays}
                min={0}
                onChange={handleCriteriaNumberChange}
              />
            </div>
          </div>
        </div>

        <div className={styles.section}>
          <div className={styles.grid}>
            <div className={styles.field}>
              <span className={styles.label}>{translate('RequiredTerms')}</span>
              <TextArea
                name="requiredTerms"
                value={requiredTermsText}
                onChange={handleRequiredTermsChange}
              />
              <span className={styles.helpText}>
                {translate('SearchFilterTermsHelpText')}
              </span>
              <CheckInput
                name="requireAllTerms"
                value={draft.criteria.requireAllTerms}
                helpText={translate('RequireAllRequiredTerms')}
                onChange={handleRequireAllTermsChange}
              />
            </div>

            <div className={styles.field}>
              <span className={styles.label}>{translate('IgnoredTerms')}</span>
              <TextArea
                name="ignoredTerms"
                value={ignoredTermsText}
                onChange={handleIgnoredTermsChange}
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

          <div className={styles.helpText}>
            {translate('ExcludedResolutions')}
          </div>
          <div className={styles.chipList}>
            {RESOLUTION_OPTIONS.map((res) => (
              <ChipButton
                key={`excl-res-${res}`}
                value={res}
                label={`${res}p`}
                isSelected={(draft.criteria.excludedResolutions || []).includes(
                  res
                )}
                onToggle={handleToggleExcludedResolution}
              />
            ))}
          </div>

          <div className={styles.helpText}>{translate('ExcludedSources')}</div>
          <div className={styles.chipList}>
            {SOURCE_OPTIONS.map((source) => (
              <ChipButton
                key={`excl-src-${source}`}
                value={source}
                label={source}
                isSelected={(draft.criteria.excludedSources || []).includes(
                  source
                )}
                onToggle={handleToggleExcludedSource}
              />
            ))}
          </div>

          <div className={styles.helpText}>
            {translate('ExcludedVideoCodecs')}
          </div>
          <div className={styles.chipList}>
            {VIDEO_CODEC_OPTIONS.map((codec) => (
              <ChipButton
                key={`excl-vcodec-${codec}`}
                value={codec}
                label={codec}
                isSelected={(draft.criteria.excludedVideoCodecs || []).includes(
                  codec
                )}
                onToggle={handleToggleExcludedVideoCodec}
              />
            ))}
          </div>

          <div className={styles.helpText}>
            {translate('ExcludedAudioCodecs')}
          </div>
          <div className={styles.chipList}>
            {AUDIO_CODEC_OPTIONS.map((codec) => (
              <ChipButton
                key={`excl-acodec-${codec}`}
                value={codec}
                label={codec}
                isSelected={(draft.criteria.excludedAudioCodecs || []).includes(
                  codec
                )}
                onToggle={handleToggleExcludedAudioCodec}
              />
            ))}
          </div>

          <div className={styles.field}>
            <span className={styles.label}>
              {translate('ExcludedReleaseGroups')}
            </span>
            <TextArea
              name="excludedReleaseGroups"
              value={excludedReleaseGroupsText}
              onChange={handleExcludedReleaseGroupsChange}
            />
            <span className={styles.helpText}>
              {translate('ExcludedReleaseGroupsHelpText')}
            </span>
          </div>
        </div>

        <div className={styles.section}>
          <div className={styles.sectionTitle}>
            {translate('SearchFilterScope')}
          </div>

          {indexersState.items.length > 0 ? (
            <>
              <div className={styles.helpText}>
                {draft.indexerIds.length === 0
                  ? translate('AllIndexers')
                  : translate('Indexers')}
              </div>
              <div className={styles.chipList}>
                {indexersState.items.map((indexer) => (
                  <ChipButton
                    key={indexer.id}
                    value={indexer.id}
                    label={indexer.name}
                    isSelected={draft.indexerIds.includes(indexer.id)}
                    onToggle={handleToggleIndexer}
                  />
                ))}
              </div>
            </>
          ) : null}

          {tagsState.items.length > 0 ? (
            <>
              <div className={styles.helpText}>
                {draft.tags.length === 0
                  ? translate('AllTags')
                  : translate('Tags')}
              </div>
              <div className={styles.chipList}>
                {tagsState.items.map((tag) => (
                  <ChipButton
                    key={tag.id}
                    value={tag.id}
                    label={tag.label}
                    isSelected={draft.tags.includes(tag.id)}
                    onToggle={handleToggleTag}
                  />
                ))}
              </div>
            </>
          ) : null}
        </div>

        <div className={styles.section}>
          <div className={styles.testHeader}>
            <div className={styles.sectionTitle}>
              {translate('SearchFilterTestSection')}
            </div>

            <Button
              kind={isTestExpanded ? kinds.PRIMARY : kinds.DEFAULT}
              size={sizes.SMALL}
              onPress={handleToggleTestExpanded}
            >
              {translate('SearchFilterTestButton')}
            </Button>
          </div>

          {isTestExpanded ? (
            <div className={styles.testPanel}>
              <div className={styles.field}>
                <span className={styles.label}>
                  {translate('SearchFilterTestReleaseTitle')}
                </span>
                <TextInput
                  name="testTitle"
                  value={testTitle}
                  placeholder={translate(
                    'SearchFilterTestReleaseTitlePlaceholder'
                  )}
                  onChange={handleTestTitleChange}
                />
              </div>

              <div className={styles.grid}>
                <div className={styles.field}>
                  <span className={styles.label}>{translate('Protocol')}</span>
                  <SelectInput
                    name="testProtocol"
                    value={testProtocol}
                    values={testProtocolOptions}
                    onChange={handleTestProtocolChange}
                  />
                </div>

                <div className={styles.field}>
                  <span className={styles.label}>{translate('SizeGb')}</span>
                  <NumberInput
                    name="testSizeGb"
                    value={testSizeGb}
                    isFloat={true}
                    min={0}
                    onChange={handleTestSizeChange}
                  />
                </div>

                <div className={styles.field}>
                  <span className={styles.label}>{translate('Seeders')}</span>
                  <NumberInput
                    name="testSeeders"
                    value={testSeeders}
                    min={0}
                    onChange={handleTestSeedersChange}
                  />
                </div>

                <div className={styles.field}>
                  <span className={styles.label}>{translate('Age')}</span>
                  <NumberInput
                    name="testAgeDays"
                    value={testAgeDays}
                    min={0}
                    onChange={handleTestAgeChange}
                  />
                </div>

                <div className={styles.field}>
                  <span className={styles.label}>
                    {translate('FreeleechOnly')}
                  </span>
                  <CheckInput
                    name="testFreeleech"
                    value={testFreeleech}
                    onChange={handleTestFreeleechChange}
                  />
                </div>
              </div>

              <div className={styles.testActions}>
                <SpinnerButton
                  kind={kinds.PRIMARY}
                  size={sizes.SMALL}
                  isSpinning={testMutation.isPending}
                  isDisabled={!testTitle.trim()}
                  onPress={handleTestPress}
                >
                  {translate('SearchFilterTestButton')}
                </SpinnerButton>
              </div>

              {testMutation.error ? (
                <Alert kind={kinds.DANGER} className={styles.testResultAlert}>
                  {testMutation.error.message}
                </Alert>
              ) : null}

              {testMutation.data ? (
                <Alert kind={testResultKind} className={styles.testResultAlert}>
                  <div>
                    <strong>{testResultTitle}</strong>
                    {testMutation.data.reason
                      ? ` — ${testMutation.data.reason}`
                      : null}
                  </div>

                  <div className={styles.helpText}>
                    {translate('SearchFilterTestDetectedAttributes')}
                  </div>

                  <div className={styles.detectedAttributes}>
                    {testMutation.data.resolution > 0 ? (
                      <span className={styles.attributeBadge}>
                        {`${testMutation.data.resolution}p`}
                      </span>
                    ) : null}
                    {testMutation.data.source ? (
                      <span className={styles.attributeBadge}>
                        {testMutation.data.source}
                      </span>
                    ) : null}
                    {testMutation.data.videoCodec ? (
                      <span className={styles.attributeBadge}>
                        {testMutation.data.videoCodec}
                      </span>
                    ) : null}
                    {testMutation.data.audioCodec ? (
                      <span className={styles.attributeBadge}>
                        {testMutation.data.audioCodec}
                      </span>
                    ) : null}
                    {testMutation.data.audioChannels ? (
                      <span className={styles.attributeBadge}>
                        {testMutation.data.audioChannels}
                      </span>
                    ) : null}
                    {testMutation.data.hdrFormats.map((hdr) => (
                      <span key={hdr} className={styles.attributeBadge}>
                        {hdr}
                      </span>
                    ))}
                    {testMutation.data.languages.map((lang) => (
                      <span key={lang} className={styles.attributeBadge}>
                        {lang}
                      </span>
                    ))}
                    {testMutation.data.releaseGroup ? (
                      <span className={styles.attributeBadge}>
                        {testMutation.data.releaseGroup}
                      </span>
                    ) : null}
                    {testMutation.data.edition ? (
                      <span className={styles.attributeBadge}>
                        {testMutation.data.edition}
                      </span>
                    ) : null}
                  </div>
                </Alert>
              ) : null}
            </div>
          ) : null}
        </div>
      </ModalBody>

      <ModalFooter>
        <Button onPress={onModalClose}>{translate('Cancel')}</Button>

        <SpinnerButton
          kind={kinds.SUCCESS}
          isSpinning={isSaving}
          isDisabled={!draft.name.trim()}
          onPress={handleSavePress}
        >
          {translate('Save')}
        </SpinnerButton>
      </ModalFooter>
    </ModalContent>
  );
}

export default EditSearchFilterModalContent;
