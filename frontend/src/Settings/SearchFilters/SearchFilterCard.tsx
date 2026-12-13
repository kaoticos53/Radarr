import React, { useCallback, useMemo } from 'react';
import Card from 'Components/Card';
import Label from 'Components/Label';
import IconButton from 'Components/Link/IconButton';
import { icons, kinds } from 'Helpers/Props';
import translate from 'Utilities/String/translate';
import { SearchFilter } from './SearchFilter';
import styles from './SearchFilterCard.css';

interface SearchFilterCardProps {
  filter: SearchFilter;
  onEdit: (filter: SearchFilter) => void;
  onClone: (filter: SearchFilter) => void;
  onToggleEnabled: (filter: SearchFilter) => void;
  onDelete: (filter: SearchFilter) => void;
}

function buildConditionPills(filter: SearchFilter): string[] {
  const { criteria, indexerIds, tags } = filter;
  const pills: string[] = [];

  if (criteria.resolutions.length > 0) {
    pills.push(criteria.resolutions.map((r) => `${r}p`).join(', '));
  }

  if (criteria.sources.length > 0) {
    pills.push(criteria.sources.join(', '));
  }

  if (criteria.videoCodecs.length > 0) {
    pills.push(criteria.videoCodecs.join(', '));
  }

  if (criteria.audioCodecs.length > 0) {
    pills.push(criteria.audioCodecs.join(', '));
  }

  if (criteria.audioChannels.length > 0) {
    pills.push(criteria.audioChannels.join(', '));
  }

  if (criteria.hdrFormats.length > 0) {
    pills.push(criteria.hdrFormats.join(', '));
  }

  if (criteria.languages.length > 0) {
    pills.push(criteria.languages.join(', '));
  }

  if (criteria.edition) {
    pills.push(`${translate('Edition')}: ${criteria.edition}`);
  }

  if (criteria.releaseGroup) {
    pills.push(`${translate('ReleaseGroup')}: ${criteria.releaseGroup}`);
  }

  if (criteria.minSizeGb != null || criteria.maxSizeGb != null) {
    pills.push(
      `${translate('Size')}: ${criteria.minSizeGb ?? 0}-${
        criteria.maxSizeGb ?? '∞'
      } GB`
    );
  }

  if (criteria.minSeeders != null) {
    pills.push(`${translate('Seeders')} ≥ ${criteria.minSeeders}`);
  }

  if (criteria.maxAgeDays != null) {
    pills.push(`${translate('Age')} ≤ ${criteria.maxAgeDays}d`);
  }

  if (criteria.protocol) {
    pills.push(criteria.protocol.toUpperCase());
  }

  if (criteria.freeleechOnly) {
    pills.push(translate('FreeleechOnly'));
  }

  if (criteria.requiredTerms.length > 0) {
    const prefix = criteria.requireAllTerms ? '+[AND] ' : '+';
    pills.push(`${prefix}${criteria.requiredTerms.join(', ')}`);
  }

  if (criteria.ignoredTerms.length > 0) {
    pills.push(`-${criteria.ignoredTerms.join(', ')}`);
  }

  if ((criteria.excludedResolutions || []).length > 0) {
    pills.push(
      `!${criteria.excludedResolutions.map((r) => `${r}p`).join(', ')}`
    );
  }

  if ((criteria.excludedSources || []).length > 0) {
    pills.push(`!${criteria.excludedSources.join(', ')}`);
  }

  if ((criteria.excludedVideoCodecs || []).length > 0) {
    pills.push(`!${criteria.excludedVideoCodecs.join(', ')}`);
  }

  if ((criteria.excludedAudioCodecs || []).length > 0) {
    pills.push(`!${criteria.excludedAudioCodecs.join(', ')}`);
  }

  if ((criteria.excludedReleaseGroups || []).length > 0) {
    pills.push(`!${criteria.excludedReleaseGroups.join(', ')}`);
  }

  if (indexerIds.length > 0) {
    pills.push(`${translate('Indexers')}: ${indexerIds.length}`);
  }

  if (tags.length > 0) {
    pills.push(`${translate('Tags')}: ${tags.length}`);
  }

  return pills;
}

function SearchFilterCard({
  filter,
  onEdit,
  onClone,
  onToggleEnabled,
  onDelete,
}: SearchFilterCardProps) {
  const pills = useMemo(() => buildConditionPills(filter), [filter]);

  const handleEditPress = useCallback(() => {
    onEdit(filter);
  }, [filter, onEdit]);

  const handleClonePress = useCallback(() => {
    onClone(filter);
  }, [filter, onClone]);

  const handleToggleEnabledPress = useCallback(() => {
    onToggleEnabled(filter);
  }, [filter, onToggleEnabled]);

  const handleDeletePress = useCallback(() => {
    onDelete(filter);
  }, [filter, onDelete]);

  return (
    <Card
      className={styles.card}
      overlayContent={true}
      onPress={handleEditPress}
    >
      <div className={styles.header}>
        <div className={styles.name}>{filter.name}</div>

        <div className={styles.buttons}>
          <IconButton
            className={styles.actionButton}
            name={filter.enabled ? icons.CHECK : icons.CLOSE}
            title={
              filter.enabled ? translate('Enabled') : translate('Disabled')
            }
            onPress={handleToggleEnabledPress}
          />

          <IconButton
            className={styles.actionButton}
            name={icons.CLONE}
            title={translate('Clone')}
            onPress={handleClonePress}
          />

          <IconButton
            className={styles.actionButton}
            name={icons.DELETE}
            title={translate('Delete')}
            onPress={handleDeletePress}
          />
        </div>
      </div>

      <div className={styles.badges}>
        <Label
          className={styles.badge}
          kind={filter.enabled ? kinds.SUCCESS : kinds.DISABLED}
        >
          {filter.enabled ? translate('Enabled') : translate('Disabled')}
        </Label>

        <Label
          className={styles.badge}
          kind={filter.action === 'hide' ? kinds.PRIMARY : kinds.WARNING}
        >
          {filter.action === 'hide'
            ? translate('SearchFilterActionHide')
            : translate('SearchFilterActionReject')}
        </Label>
      </div>

      <div className={styles.summaryList}>
        {pills.map((pill) => (
          <Label key={pill} className={styles.summaryLabel} outline={true}>
            {pill}
          </Label>
        ))}
      </div>
    </Card>
  );
}

export default SearchFilterCard;
