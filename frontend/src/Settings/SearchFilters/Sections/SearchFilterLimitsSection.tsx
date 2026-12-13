import React, { useMemo } from 'react';
import CheckInput from 'Components/Form/CheckInput';
import NumberInput from 'Components/Form/NumberInput';
import SelectInput, { SelectInputOption } from 'Components/Form/SelectInput';
import TextInput from 'Components/Form/TextInput';
import { CheckInputChanged, InputChanged } from 'typings/inputs';
import translate from 'Utilities/String/translate';
import { SearchFilterCriteria } from '../SearchFilter';
import styles from '../EditSearchFilterModalContent.css';

interface SearchFilterLimitsSectionProps {
  criteria: SearchFilterCriteria;
  onCriteriaTextChange: (change: InputChanged<string>) => void;
  onCriteriaNumberChange: (change: InputChanged<number | null>) => void;
  onProtocolChange: (change: InputChanged<string>) => void;
  onFreeleechChange: (change: CheckInputChanged) => void;
}

function SearchFilterLimitsSection({
  criteria,
  onCriteriaTextChange,
  onCriteriaNumberChange,
  onProtocolChange,
  onFreeleechChange,
}: SearchFilterLimitsSectionProps) {
  const protocolOptions: SelectInputOption[] = useMemo(
    () => [
      { key: 'any', value: () => translate('AnyProtocol') },
      { key: 'usenet', value: 'Usenet' },
      { key: 'torrent', value: 'Torrent' },
    ],
    []
  );

  return (
    <div className={styles.section}>
      <div className={styles.grid}>
        <div className={styles.field}>
          <span className={styles.label}>{translate('Edition')}</span>
          <TextInput
            name="edition"
            value={criteria.edition || ''}
            onChange={onCriteriaTextChange}
          />
        </div>

        <div className={styles.field}>
          <span className={styles.label}>{translate('ReleaseGroup')}</span>
          <TextInput
            name="releaseGroup"
            value={criteria.releaseGroup || ''}
            onChange={onCriteriaTextChange}
          />
        </div>

        <div className={styles.field}>
          <span className={styles.label}>{translate('Protocol')}</span>
          <SelectInput
            name="protocol"
            value={criteria.protocol || 'any'}
            values={protocolOptions}
            onChange={onProtocolChange}
          />
        </div>

        <div className={styles.field}>
          <span className={styles.label}>{translate('FreeleechOnly')}</span>
          <CheckInput
            name="freeleechOnly"
            value={criteria.freeleechOnly}
            onChange={onFreeleechChange}
          />
        </div>

        <div className={styles.field}>
          <span className={styles.label}>{translate('MinSizeGb')}</span>
          <NumberInput
            name="minSizeGb"
            value={criteria.minSizeGb}
            isFloat={true}
            min={0}
            onChange={onCriteriaNumberChange}
          />
        </div>

        <div className={styles.field}>
          <span className={styles.label}>{translate('MaxSizeGb')}</span>
          <NumberInput
            name="maxSizeGb"
            value={criteria.maxSizeGb}
            isFloat={true}
            min={0}
            onChange={onCriteriaNumberChange}
          />
        </div>

        <div className={styles.field}>
          <span className={styles.label}>{translate('MinSeeders')}</span>
          <NumberInput
            name="minSeeders"
            value={criteria.minSeeders}
            min={0}
            onChange={onCriteriaNumberChange}
          />
        </div>

        <div className={styles.field}>
          <span className={styles.label}>{translate('MaxAgeDays')}</span>
          <NumberInput
            name="maxAgeDays"
            value={criteria.maxAgeDays}
            min={0}
            onChange={onCriteriaNumberChange}
          />
        </div>
      </div>
    </div>
  );
}

export default SearchFilterLimitsSection;
