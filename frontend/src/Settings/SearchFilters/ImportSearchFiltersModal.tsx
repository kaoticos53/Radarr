import React, { useCallback, useMemo, useState } from 'react';
import Alert from 'Components/Alert';
import SelectInput, { SelectInputOption } from 'Components/Form/SelectInput';
import TextArea from 'Components/Form/TextArea';
import Button from 'Components/Link/Button';
import SpinnerButton from 'Components/Link/SpinnerButton';
import Modal from 'Components/Modal/Modal';
import ModalBody from 'Components/Modal/ModalBody';
import ModalContent from 'Components/Modal/ModalContent';
import ModalFooter from 'Components/Modal/ModalFooter';
import ModalHeader from 'Components/Modal/ModalHeader';
import { kinds, sizes } from 'Helpers/Props';
import { InputChanged } from 'typings/inputs';
import translate from 'Utilities/String/translate';
import { SearchFilter, SearchFilterImportConflictMode } from './SearchFilter';
import { useImportSearchFilters } from './useSearchFilters';
import styles from './ImportSearchFiltersModal.css';

interface ImportSearchFiltersModalProps {
  isOpen: boolean;
  onModalClose: () => void;
}

function ImportSearchFiltersModal({
  isOpen,
  onModalClose,
}: ImportSearchFiltersModalProps) {
  const importMutation = useImportSearchFilters();

  const [jsonText, setJsonText] = useState('');
  const [conflictResolution, setConflictResolution] =
    useState<SearchFilterImportConflictMode>('rename');
  const [parseError, setParseError] = useState<string | null>(null);

  const conflictOptions: SelectInputOption[] = useMemo(
    () => [
      { key: 'rename', value: () => translate('ConflictResolutionRename') },
      { key: 'skip', value: () => translate('ConflictResolutionSkip') },
      {
        key: 'overwrite',
        value: () => translate('ConflictResolutionOverwrite'),
      },
    ],
    []
  );

  const handleJsonChange = useCallback(({ value }: InputChanged<string>) => {
    setJsonText(value);
    setParseError(null);
  }, []);

  const handleConflictChange = useCallback(
    ({ value }: InputChanged<SearchFilterImportConflictMode>) => {
      setConflictResolution(value);
    },
    []
  );

  const handleFileChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) {
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setJsonText(reader.result);
          setParseError(null);
        }
      };
      reader.readAsText(file);
    },
    []
  );

  const handleClose = useCallback(() => {
    importMutation.reset();
    setParseError(null);
    onModalClose();
  }, [importMutation, onModalClose]);

  const handleImportPress = useCallback(() => {
    setParseError(null);

    let parsed: unknown = null;
    try {
      parsed = JSON.parse(jsonText);
    } catch (err) {
      setParseError(
        err instanceof Error ? err.message : 'Invalid JSON format.'
      );
      return;
    }

    let filters: Array<SearchFilter | Omit<SearchFilter, 'id'>> = [];

    if (Array.isArray(parsed)) {
      filters = parsed as Array<SearchFilter | Omit<SearchFilter, 'id'>>;
    } else if (
      parsed &&
      typeof parsed === 'object' &&
      Array.isArray((parsed as { filters?: unknown }).filters)
    ) {
      filters = (
        parsed as { filters: Array<SearchFilter | Omit<SearchFilter, 'id'>> }
      ).filters;
    } else if (parsed && typeof parsed === 'object') {
      filters = [parsed as SearchFilter | Omit<SearchFilter, 'id'>];
    }

    if (filters.length === 0) {
      setParseError('JSON must contain at least one search filter.');
      return;
    }

    importMutation.mutate({
      filters,
      conflictResolution,
    });
  }, [conflictResolution, importMutation, jsonText]);

  return (
    <Modal isOpen={isOpen} size={sizes.MEDIUM} onModalClose={handleClose}>
      <ModalContent onModalClose={handleClose}>
        <ModalHeader>{translate('ImportSearchFilters')}</ModalHeader>

        <ModalBody>
          <div className={styles.field}>
            <span className={styles.label}>
              {translate('ConflictResolution')}
            </span>
            <SelectInput
              name="conflictResolution"
              value={conflictResolution}
              values={conflictOptions}
              onChange={handleConflictChange}
            />
          </div>

          <div className={styles.field}>
            <span className={styles.label}>
              {translate('ImportSearchFiltersJsonLabel')}
            </span>
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
            />
            <div className={styles.helpText}>
              {translate('ImportSearchFiltersHelpText')}
            </div>
          </div>

          <div className={styles.field}>
            <TextArea
              name="importJson"
              value={jsonText}
              onChange={handleJsonChange}
            />
          </div>

          {parseError ? (
            <Alert kind={kinds.DANGER} className={styles.alert}>
              {parseError}
            </Alert>
          ) : null}

          {importMutation.error ? (
            <Alert kind={kinds.DANGER} className={styles.alert}>
              {importMutation.error.message}
            </Alert>
          ) : null}

          {importMutation.data ? (
            <Alert kind={kinds.SUCCESS} className={styles.alert}>
              {translate('ImportSearchFiltersResult', {
                imported: importMutation.data.imported,
                updated: importMutation.data.updated,
                skipped: importMutation.data.skipped,
              })}
              {importMutation.data.errors.length > 0 ? (
                <div>{importMutation.data.errors.join(' | ')}</div>
              ) : null}
            </Alert>
          ) : null}
        </ModalBody>

        <ModalFooter>
          <Button onPress={handleClose}>{translate('Close')}</Button>

          <SpinnerButton
            kind={kinds.PRIMARY}
            isSpinning={importMutation.isPending}
            isDisabled={!jsonText.trim()}
            onPress={handleImportPress}
          >
            {translate('ImportJson')}
          </SpinnerButton>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export default ImportSearchFiltersModal;
