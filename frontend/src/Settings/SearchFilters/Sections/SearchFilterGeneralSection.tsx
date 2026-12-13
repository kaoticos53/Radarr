import React, { useMemo } from 'react';
import CheckInput from 'Components/Form/CheckInput';
import SelectInput, { SelectInputOption } from 'Components/Form/SelectInput';
import TextInput from 'Components/Form/TextInput';
import { CheckInputChanged, InputChanged } from 'typings/inputs';
import translate from 'Utilities/String/translate';
import { SearchFilterAction } from '../SearchFilter';
import styles from '../EditSearchFilterModalContent.css';

interface SearchFilterGeneralSectionProps {
  name: string;
  enabled: boolean;
  action: SearchFilterAction;
  onNameChange: (change: InputChanged<string>) => void;
  onEnabledChange: (change: CheckInputChanged) => void;
  onActionChange: (change: InputChanged<SearchFilterAction>) => void;
}

function SearchFilterGeneralSection({
  name,
  enabled,
  action,
  onNameChange,
  onEnabledChange,
  onActionChange,
}: SearchFilterGeneralSectionProps) {
  const actionOptions: SelectInputOption[] = useMemo(
    () => [
      { key: 'hide', value: () => translate('SearchFilterActionHide') },
      { key: 'reject', value: () => translate('SearchFilterActionReject') },
    ],
    []
  );

  return (
    <div className={styles.grid}>
      <div className={styles.field}>
        <span className={styles.label}>{translate('Name')}</span>
        <TextInput name="name" value={name} onChange={onNameChange} />
      </div>

      <div className={styles.field}>
        <span className={styles.label}>{translate('Enabled')}</span>
        <CheckInput name="enabled" value={enabled} onChange={onEnabledChange} />
      </div>

      <div className={styles.field}>
        <span className={styles.label}>{translate('SearchFilterAction')}</span>
        <SelectInput
          name="action"
          value={action}
          values={actionOptions}
          onChange={onActionChange}
        />
      </div>
    </div>
  );
}

export default SearchFilterGeneralSection;
