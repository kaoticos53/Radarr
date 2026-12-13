import React, { useCallback, useMemo, useState } from 'react';
import CheckInput from 'Components/Form/CheckInput';
import NumberInput from 'Components/Form/NumberInput';
import SelectInput, { SelectInputOption } from 'Components/Form/SelectInput';
import TextInput from 'Components/Form/TextInput';
import Icon from 'Components/Icon';
import Button from 'Components/Link/Button';
import { icons, kinds, sizes } from 'Helpers/Props';
import Indexer from 'typings/Indexer';
import { CheckInputChanged, InputChanged } from 'typings/inputs';
import Release from 'typings/Release';
import translate from 'Utilities/String/translate';
import {
  countActiveAdvancedFilters,
  DEFAULT_ADVANCED_FILTER_STATE,
  extractReleaseFilterFacets,
  isValidRegex,
  ReleaseAdvancedFilterState,
} from './releaseAdvancedFilter';
import styles from './InteractiveSearchAdvancedFilter.css';

interface InteractiveSearchAdvancedFilterProps {
  releases: Release[];
  filteredCount: number;
  totalCount: number;
  isFetching: boolean;
  availableIndexers: Indexer[];
  selectedSearchIndexerIds: number[];
  includeHidden: boolean;
  filterState: ReleaseAdvancedFilterState;
  onFilterChange: (nextState: ReleaseAdvancedFilterState) => void;
  onSelectedSearchIndexersChange: (indexerIds: number[]) => void;
  onIncludeHiddenChange: (includeHidden: boolean) => void;
  onSearchSelectedIndexers: () => void;
  onSaveCustomFilter: (label: string) => void;
  onSaveAsSearchFilter?: () => void;
}

function toggleArrayItem<T>(list: T[], item: T): T[] {
  return list.includes(item)
    ? list.filter((value) => value !== item)
    : [...list, item];
}

interface FilterChipProps<T extends string | number> {
  value: T;
  label: string;
  className: string;
  onToggle: (value: T) => void;
}

function FilterChip<T extends string | number>({
  value,
  label,
  className,
  onToggle,
}: FilterChipProps<T>) {
  const handlePress = useCallback(() => {
    onToggle(value);
  }, [onToggle, value]);

  return (
    <button type="button" className={className} onClick={handlePress}>
      {label}
    </button>
  );
}

function InteractiveSearchAdvancedFilter({
  releases,
  filteredCount,
  totalCount,
  isFetching,
  availableIndexers,
  selectedSearchIndexerIds,
  includeHidden,
  filterState,
  onFilterChange,
  onSelectedSearchIndexersChange,
  onIncludeHiddenChange,
  onSearchSelectedIndexers,
  onSaveCustomFilter,
  onSaveAsSearchFilter,
}: InteractiveSearchAdvancedFilterProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSaveOpen, setIsSaveOpen] = useState(false);
  const [customFilterName, setCustomFilterName] = useState('');

  const facets = useMemo(
    () => extractReleaseFilterFacets(releases),
    [releases]
  );

  const activeFilterCount = useMemo(
    () => countActiveAdvancedFilters(filterState),
    [filterState]
  );

  const regexValid = useMemo(
    () => !filterState.isRegex || isValidRegex(filterState.searchText),
    [filterState.isRegex, filterState.searchText]
  );

  const protocolOptions: SelectInputOption[] = useMemo(
    () => [
      { key: 'all', value: () => translate('AllProtocols') },
      { key: 'usenet', value: 'Usenet' },
      { key: 'torrent', value: 'Torrent' },
    ],
    []
  );

  const handleSearchTextChange = useCallback(
    ({ value }: InputChanged<string>) => {
      onFilterChange({
        ...filterState,
        searchText: value,
      });
    },
    [filterState, onFilterChange]
  );

  const handleRegexToggle = useCallback(() => {
    onFilterChange({
      ...filterState,
      isRegex: !filterState.isRegex,
    });
  }, [filterState, onFilterChange]);

  const handleApprovedToggle = useCallback(() => {
    onFilterChange({
      ...filterState,
      approvedOnly: !filterState.approvedOnly,
    });
  }, [filterState, onFilterChange]);

  const handleFreeleechToggle = useCallback(() => {
    onFilterChange({
      ...filterState,
      freeleechOnly: !filterState.freeleechOnly,
    });
  }, [filterState, onFilterChange]);

  const handleHideFailedChange = useCallback(
    ({ value }: CheckInputChanged) => {
      onFilterChange({
        ...filterState,
        hideFailed: value,
      });
    },
    [filterState, onFilterChange]
  );

  const handleIncludeHiddenChange = useCallback(
    ({ value }: CheckInputChanged) => {
      onIncludeHiddenChange(value);
    },
    [onIncludeHiddenChange]
  );

  const handleProtocolChange = useCallback(
    ({ value }: InputChanged<string>) => {
      onFilterChange({
        ...filterState,
        protocol: value,
      });
    },
    [filterState, onFilterChange]
  );

  const handleTextFieldChange = useCallback(
    ({ name, value }: InputChanged<string>) => {
      onFilterChange({
        ...filterState,
        [name]: value,
      });
    },
    [filterState, onFilterChange]
  );

  const handleNumberFieldChange = useCallback(
    ({ name, value }: InputChanged<number | null>) => {
      onFilterChange({
        ...filterState,
        [name]: value,
      });
    },
    [filterState, onFilterChange]
  );

  const handleClearFilters = useCallback(() => {
    onFilterChange(DEFAULT_ADVANCED_FILTER_STATE);
  }, [onFilterChange]);

  const handleToggleExpanded = useCallback(() => {
    setIsExpanded((prev) => !prev);
  }, []);

  const handleToggleSaveOpen = useCallback(() => {
    setIsSaveOpen((prev) => !prev);
  }, []);

  const handleSaveNameChange = useCallback(
    ({ value }: InputChanged<string>) => {
      setCustomFilterName(value);
    },
    []
  );

  const handleConfirmSave = useCallback(() => {
    const trimmed = customFilterName.trim();

    if (!trimmed) {
      return;
    }

    onSaveCustomFilter(trimmed);
    setCustomFilterName('');
    setIsSaveOpen(false);
  }, [customFilterName, onSaveCustomFilter]);

  const handleToggleSearchIndexer = useCallback(
    (indexerId: number) => {
      onSelectedSearchIndexersChange(
        toggleArrayItem(selectedSearchIndexerIds, indexerId)
      );
    },
    [onSelectedSearchIndexersChange, selectedSearchIndexerIds]
  );

  const handleToggleResolution = useCallback(
    (res: number) => {
      onFilterChange({
        ...filterState,
        resolutions: toggleArrayItem(filterState.resolutions, res),
      });
    },
    [filterState, onFilterChange]
  );

  const handleToggleSource = useCallback(
    (src: string) => {
      onFilterChange({
        ...filterState,
        sources: toggleArrayItem(filterState.sources, src),
      });
    },
    [filterState, onFilterChange]
  );

  const handleToggleVideoCodec = useCallback(
    (codec: string) => {
      onFilterChange({
        ...filterState,
        videoCodecs: toggleArrayItem(filterState.videoCodecs, codec),
      });
    },
    [filterState, onFilterChange]
  );

  const handleToggleAudioCodec = useCallback(
    (codec: string) => {
      onFilterChange({
        ...filterState,
        audioCodecs: toggleArrayItem(filterState.audioCodecs, codec),
      });
    },
    [filterState, onFilterChange]
  );

  const handleToggleHdrFormat = useCallback(
    (hdr: string) => {
      onFilterChange({
        ...filterState,
        hdrFormats: toggleArrayItem(filterState.hdrFormats, hdr),
      });
    },
    [filterState, onFilterChange]
  );

  const handleToggleLanguage = useCallback(
    (lang: string) => {
      onFilterChange({
        ...filterState,
        languages: toggleArrayItem(filterState.languages, lang),
      });
    },
    [filterState, onFilterChange]
  );

  const handleToggleIndexerFacet = useCallback(
    (indexerId: number) => {
      onFilterChange({
        ...filterState,
        indexerIds: toggleArrayItem(filterState.indexerIds, indexerId),
      });
    },
    [filterState, onFilterChange]
  );

  const handleToggleIndexerFlag = useCallback(
    (flag: string) => {
      onFilterChange({
        ...filterState,
        indexerFlags: toggleArrayItem(filterState.indexerFlags, flag),
      });
    },
    [filterState, onFilterChange]
  );

  const handleToggleIncludeCustomFormat = useCallback(
    (cf: string) => {
      onFilterChange({
        ...filterState,
        includeCustomFormats: toggleArrayItem(
          filterState.includeCustomFormats,
          cf
        ),
      });
    },
    [filterState, onFilterChange]
  );

  const handleToggleExcludeCustomFormat = useCallback(
    (cf: string) => {
      onFilterChange({
        ...filterState,
        excludeCustomFormats: toggleArrayItem(
          filterState.excludeCustomFormats,
          cf
        ),
      });
    },
    [filterState, onFilterChange]
  );

  const interactiveIndexers = useMemo(
    () =>
      availableIndexers
        .filter((indexer) => indexer.enableInteractiveSearch)
        .sort((a, b) => a.name.localeCompare(b.name)),
    [availableIndexers]
  );

  return (
    <div className={styles.container}>
      <div className={styles.quickBar}>
        <div className={styles.searchInputWrapper}>
          <TextInput
            className={styles.searchInput}
            name="searchText"
            value={filterState.searchText}
            placeholder={translate('FilterReleasesPlaceholder')}
            hasError={!regexValid}
            onChange={handleSearchTextChange}
          />
          <Button
            className={styles.regexButton}
            kind={filterState.isRegex ? kinds.PRIMARY : kinds.DEFAULT}
            size={sizes.SMALL}
            title={translate('Regex')}
            onPress={handleRegexToggle}
          >
            .*
          </Button>
        </div>

        <Button
          className={styles.quickControl}
          kind={filterState.approvedOnly ? kinds.PRIMARY : kinds.DEFAULT}
          size={sizes.SMALL}
          onPress={handleApprovedToggle}
        >
          {translate('ApprovedOnly')}
        </Button>

        <Button
          className={styles.quickControl}
          kind={filterState.freeleechOnly ? kinds.PRIMARY : kinds.DEFAULT}
          size={sizes.SMALL}
          onPress={handleFreeleechToggle}
        >
          {translate('FreeleechOnly')}
        </Button>

        <div className={styles.quickControl}>
          <SelectInput
            className={styles.protocolSelect}
            name="protocol"
            value={filterState.protocol}
            values={protocolOptions}
            onChange={handleProtocolChange}
          />
        </div>

        <Button
          className={styles.quickControl}
          kind={
            isExpanded || activeFilterCount > 0 ? kinds.PRIMARY : kinds.DEFAULT
          }
          size={sizes.SMALL}
          onPress={handleToggleExpanded}
        >
          <Icon name={icons.FILTER} />{' '}
          {activeFilterCount > 0
            ? `${translate('AdvancedFilters')} (${activeFilterCount})`
            : translate('AdvancedFilters')}
        </Button>

        {activeFilterCount > 0 ? (
          <>
            <Button
              className={styles.quickControl}
              kind={kinds.DEFAULT}
              size={sizes.SMALL}
              onPress={handleToggleSaveOpen}
            >
              {translate('SaveFilter')}
            </Button>

            <Button
              className={styles.quickControl}
              kind={kinds.WARNING}
              size={sizes.SMALL}
              onPress={handleClearFilters}
            >
              {translate('ClearFilters')}
            </Button>
          </>
        ) : null}

        {onSaveAsSearchFilter &&
        (activeFilterCount > 0 || selectedSearchIndexerIds.length > 0) ? (
          <Button
            className={styles.quickControl}
            kind={kinds.PRIMARY}
            size={sizes.SMALL}
            onPress={onSaveAsSearchFilter}
          >
            {translate('SaveAsSearchFilter')}
          </Button>
        ) : null}

        <span className={styles.counter}>
          {translate('ShowingFilteredReleases', {
            filtered: filteredCount,
            total: totalCount,
          })}
        </span>
      </div>

      {regexValid ? null : (
        <div className={styles.regexError}>{translate('InvalidRegex')}</div>
      )}

      {isSaveOpen ? (
        <div className={styles.saveBar}>
          <TextInput
            className={styles.saveInput}
            name="customFilterName"
            value={customFilterName}
            placeholder={translate('FilterNamePlaceholder')}
            onChange={handleSaveNameChange}
          />
          <Button
            kind={kinds.SUCCESS}
            size={sizes.SMALL}
            isDisabled={!customFilterName.trim()}
            onPress={handleConfirmSave}
          >
            {translate('Save')}
          </Button>
        </div>
      ) : null}

      {isExpanded ? (
        <div className={styles.advancedPanel}>
          {interactiveIndexers.length > 0 ? (
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <span className={styles.sectionTitle}>
                  {translate('PreselectIndexers')}
                </span>
                <Button
                  kind={kinds.PRIMARY}
                  size={sizes.SMALL}
                  isDisabled={isFetching}
                  onPress={onSearchSelectedIndexers}
                >
                  <Icon name={icons.SEARCH} />{' '}
                  {translate('SearchSelectedIndexers')}
                </Button>
              </div>
              <div className={styles.chipList}>
                {interactiveIndexers.map((indexer) => {
                  const isSelected = selectedSearchIndexerIds.includes(
                    indexer.id
                  );

                  return (
                    <FilterChip
                      key={indexer.id}
                      value={indexer.id}
                      label={indexer.name}
                      className={isSelected ? styles.chipSelected : styles.chip}
                      onToggle={handleToggleSearchIndexer}
                    />
                  );
                })}
              </div>
            </div>
          ) : null}

          {facets.resolutions.length > 0 ? (
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <span className={styles.sectionTitle}>
                  {translate('Resolution')}
                </span>
              </div>
              <div className={styles.chipList}>
                {facets.resolutions.map((res) => {
                  const isSelected = filterState.resolutions.includes(res);

                  return (
                    <FilterChip
                      key={res}
                      value={res}
                      label={`${res}p`}
                      className={isSelected ? styles.chipSelected : styles.chip}
                      onToggle={handleToggleResolution}
                    />
                  );
                })}
              </div>
            </div>
          ) : null}

          {facets.sources.length > 0 ? (
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <span className={styles.sectionTitle}>
                  {translate('Source')}
                </span>
              </div>
              <div className={styles.chipList}>
                {facets.sources.map((src) => {
                  const isSelected = filterState.sources.includes(src);

                  return (
                    <FilterChip
                      key={src}
                      value={src}
                      label={src}
                      className={isSelected ? styles.chipSelected : styles.chip}
                      onToggle={handleToggleSource}
                    />
                  );
                })}
              </div>
            </div>
          ) : null}

          {facets.videoCodecs.length > 0 ? (
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <span className={styles.sectionTitle}>
                  {translate('VideoCodec')}
                </span>
              </div>
              <div className={styles.chipList}>
                {facets.videoCodecs.map((codec) => {
                  const isSelected = filterState.videoCodecs.includes(codec);

                  return (
                    <FilterChip
                      key={codec}
                      value={codec}
                      label={codec}
                      className={isSelected ? styles.chipSelected : styles.chip}
                      onToggle={handleToggleVideoCodec}
                    />
                  );
                })}
              </div>
            </div>
          ) : null}

          {facets.audioCodecs.length > 0 ? (
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <span className={styles.sectionTitle}>
                  {translate('AudioCodec')}
                </span>
              </div>
              <div className={styles.chipList}>
                {facets.audioCodecs.map((codec) => {
                  const isSelected = filterState.audioCodecs.includes(codec);

                  return (
                    <FilterChip
                      key={codec}
                      value={codec}
                      label={codec}
                      className={isSelected ? styles.chipSelected : styles.chip}
                      onToggle={handleToggleAudioCodec}
                    />
                  );
                })}
              </div>
            </div>
          ) : null}

          {facets.hdrFormats.length > 0 ? (
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <span className={styles.sectionTitle}>
                  {translate('HdrFormat')}
                </span>
              </div>
              <div className={styles.chipList}>
                {facets.hdrFormats.map((hdr) => {
                  const isSelected = filterState.hdrFormats.includes(hdr);

                  return (
                    <FilterChip
                      key={hdr}
                      value={hdr}
                      label={hdr}
                      className={isSelected ? styles.chipSelected : styles.chip}
                      onToggle={handleToggleHdrFormat}
                    />
                  );
                })}
              </div>
            </div>
          ) : null}

          {facets.languages.length > 0 ? (
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <span className={styles.sectionTitle}>
                  {translate('Languages')}
                </span>
              </div>
              <div className={styles.chipList}>
                {facets.languages.map((lang) => {
                  const isSelected = filterState.languages.includes(lang);

                  return (
                    <FilterChip
                      key={lang}
                      value={lang}
                      label={lang}
                      className={isSelected ? styles.chipSelected : styles.chip}
                      onToggle={handleToggleLanguage}
                    />
                  );
                })}
              </div>
            </div>
          ) : null}

          {facets.indexers.length > 0 ? (
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <span className={styles.sectionTitle}>
                  {translate('Indexers')}
                </span>
              </div>
              <div className={styles.chipList}>
                {facets.indexers.map((indexer) => {
                  const isSelected = filterState.indexerIds.includes(
                    indexer.id
                  );

                  return (
                    <FilterChip
                      key={indexer.id}
                      value={indexer.id}
                      label={indexer.name}
                      className={isSelected ? styles.chipSelected : styles.chip}
                      onToggle={handleToggleIndexerFacet}
                    />
                  );
                })}
              </div>
            </div>
          ) : null}

          {facets.indexerFlags.length > 0 ? (
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <span className={styles.sectionTitle}>
                  {translate('IndexerFlags')}
                </span>
              </div>
              <div className={styles.chipList}>
                {facets.indexerFlags.map((flag) => {
                  const isSelected = filterState.indexerFlags.includes(flag);

                  return (
                    <FilterChip
                      key={flag}
                      value={flag}
                      label={flag}
                      className={isSelected ? styles.chipSelected : styles.chip}
                      onToggle={handleToggleIndexerFlag}
                    />
                  );
                })}
              </div>
            </div>
          ) : null}

          {facets.customFormats.length > 0 ? (
            <>
              <div className={styles.section}>
                <div className={styles.sectionHeader}>
                  <span className={styles.sectionTitle}>
                    {translate('IncludeCustomFormats')}
                  </span>
                </div>
                <div className={styles.chipList}>
                  {facets.customFormats.map((cf) => {
                    const isSelected =
                      filterState.includeCustomFormats.includes(cf);

                    return (
                      <FilterChip
                        key={cf}
                        value={cf}
                        label={cf}
                        className={
                          isSelected ? styles.chipSelected : styles.chip
                        }
                        onToggle={handleToggleIncludeCustomFormat}
                      />
                    );
                  })}
                </div>
              </div>

              <div className={styles.section}>
                <div className={styles.sectionHeader}>
                  <span className={styles.sectionTitle}>
                    {translate('ExcludeCustomFormats')}
                  </span>
                </div>
                <div className={styles.chipList}>
                  {facets.customFormats.map((cf) => {
                    const isExcluded =
                      filterState.excludeCustomFormats.includes(cf);

                    return (
                      <FilterChip
                        key={cf}
                        value={cf}
                        label={cf}
                        className={
                          isExcluded ? styles.chipExcluded : styles.chip
                        }
                        onToggle={handleToggleExcludeCustomFormat}
                      />
                    );
                  })}
                </div>
              </div>
            </>
          ) : null}

          <div className={styles.rangeGrid}>
            <div className={styles.rangeField}>
              <span className={styles.rangeLabel}>
                {translate('ReleaseGroup')}
              </span>
              <TextInput
                name="releaseGroup"
                value={filterState.releaseGroup}
                onChange={handleTextFieldChange}
              />
            </div>

            <div className={styles.rangeField}>
              <span className={styles.rangeLabel}>{translate('Edition')}</span>
              <TextInput
                name="edition"
                value={filterState.edition}
                onChange={handleTextFieldChange}
              />
            </div>

            <div className={styles.rangeField}>
              <span className={styles.rangeLabel}>
                {translate('MinSizeGb')}
              </span>
              <NumberInput
                name="minSizeGb"
                value={filterState.minSizeGb}
                isFloat={true}
                min={0}
                onChange={handleNumberFieldChange}
              />
            </div>

            <div className={styles.rangeField}>
              <span className={styles.rangeLabel}>
                {translate('MaxSizeGb')}
              </span>
              <NumberInput
                name="maxSizeGb"
                value={filterState.maxSizeGb}
                isFloat={true}
                min={0}
                onChange={handleNumberFieldChange}
              />
            </div>

            <div className={styles.rangeField}>
              <span className={styles.rangeLabel}>
                {translate('MinSeeders')}
              </span>
              <NumberInput
                name="minSeeders"
                value={filterState.minSeeders}
                min={0}
                onChange={handleNumberFieldChange}
              />
            </div>

            <div className={styles.rangeField}>
              <span className={styles.rangeLabel}>
                {translate('MaxAgeDays')}
              </span>
              <NumberInput
                name="maxAgeDays"
                value={filterState.maxAgeDays}
                min={0}
                onChange={handleNumberFieldChange}
              />
            </div>

            <div className={styles.rangeField}>
              <span className={styles.rangeLabel}>
                {translate('MinCustomFormatScore')}
              </span>
              <NumberInput
                name="minCustomFormatScore"
                value={filterState.minCustomFormatScore}
                onChange={handleNumberFieldChange}
              />
            </div>
          </div>

          <div className={styles.checkboxRow}>
            <CheckInput
              name="hideFailed"
              value={filterState.hideFailed}
              onChange={handleHideFailedChange}
            />
            <span className={styles.checkboxLabel}>
              {translate('HidePreviouslyFailed')}
            </span>
          </div>

          <div className={styles.checkboxRow}>
            <CheckInput
              name="includeHidden"
              value={includeHidden}
              onChange={handleIncludeHiddenChange}
            />
            <span className={styles.checkboxLabel}>
              {translate('IncludeHiddenSearchFilters')}
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default InteractiveSearchAdvancedFilter;
