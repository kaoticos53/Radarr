import React, { useCallback } from 'react';
import styles from '../EditSearchFilterModalContent.css';

export interface ChipOption<T extends string | number> {
  value: T;
  label: string;
}

interface ChipButtonProps<T extends string | number> {
  value: T;
  label: string;
  isSelected: boolean;
  onToggle: (value: T) => void;
}

export function ChipButton<T extends string | number>({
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

interface ChipSelectorProps<T extends string | number> {
  options: ChipOption<T>[];
  selectedValues: T[];
  keyPrefix?: string;
  title?: string;
  subLabel?: string;
  onToggle: (value: T) => void;
}

function ChipSelector<T extends string | number>({
  options,
  selectedValues,
  keyPrefix = '',
  title,
  subLabel,
  onToggle,
}: ChipSelectorProps<T>) {
  return (
    <>
      {title ? <div className={styles.sectionTitle}>{title}</div> : null}
      {subLabel ? <div className={styles.helpText}>{subLabel}</div> : null}
      <div className={styles.chipList}>
        {options.map((option) => (
          <ChipButton
            key={`${keyPrefix}${option.value}`}
            value={option.value}
            label={option.label}
            isSelected={selectedValues.includes(option.value)}
            onToggle={onToggle}
          />
        ))}
      </div>
    </>
  );
}

export default ChipSelector;
