import React, { useMemo } from 'react';
import translate from 'Utilities/String/translate';
import { useIndexerOptions, useTagOptions } from '../useSearchFilterOptions';
import ChipSelector from './ChipSelector';
import styles from '../EditSearchFilterModalContent.css';

interface SearchFilterScopeSectionProps {
  selectedIndexerIds: number[];
  selectedTags: number[];
  onToggleIndexer: (indexerId: number) => void;
  onToggleTag: (tagId: number) => void;
}

function SearchFilterScopeSection({
  selectedIndexerIds,
  selectedTags,
  onToggleIndexer,
  onToggleTag,
}: SearchFilterScopeSectionProps) {
  const { data: indexers = [] } = useIndexerOptions();
  const { data: tags = [] } = useTagOptions();

  const indexerOptions = useMemo(
    () =>
      indexers.map((indexer) => ({ value: indexer.id, label: indexer.name })),
    [indexers]
  );

  const tagOptions = useMemo(
    () => tags.map((tag) => ({ value: tag.id, label: tag.label })),
    [tags]
  );

  return (
    <div className={styles.section}>
      <div className={styles.sectionTitle}>
        {translate('SearchFilterScope')}
      </div>

      {indexerOptions.length > 0 ? (
        <ChipSelector
          subLabel={
            selectedIndexerIds.length === 0
              ? translate('AllIndexers')
              : translate('Indexers')
          }
          options={indexerOptions}
          selectedValues={selectedIndexerIds}
          onToggle={onToggleIndexer}
        />
      ) : null}

      {tagOptions.length > 0 ? (
        <ChipSelector
          subLabel={
            selectedTags.length === 0 ? translate('AllTags') : translate('Tags')
          }
          options={tagOptions}
          selectedValues={selectedTags}
          onToggle={onToggleTag}
        />
      ) : null}
    </div>
  );
}

export default SearchFilterScopeSection;
