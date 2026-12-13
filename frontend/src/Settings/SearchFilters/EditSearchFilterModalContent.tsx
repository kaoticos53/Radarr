import React, { useCallback } from 'react';
import Alert from 'Components/Alert';
import Button from 'Components/Link/Button';
import SpinnerButton from 'Components/Link/SpinnerButton';
import ModalBody from 'Components/Modal/ModalBody';
import ModalContent from 'Components/Modal/ModalContent';
import ModalFooter from 'Components/Modal/ModalFooter';
import ModalHeader from 'Components/Modal/ModalHeader';
import { kinds } from 'Helpers/Props';
import translate from 'Utilities/String/translate';
import { SearchFilter } from './SearchFilter';
import SearchFilterGeneralSection from './Sections/SearchFilterGeneralSection';
import SearchFilterLimitsSection from './Sections/SearchFilterLimitsSection';
import SearchFilterMediaSection from './Sections/SearchFilterMediaSection';
import SearchFilterScopeSection from './Sections/SearchFilterScopeSection';
import SearchFilterTermsSection from './Sections/SearchFilterTermsSection';
import SearchFilterTesterSection from './Sections/SearchFilterTesterSection';
import { useSearchFilterDraft } from './useSearchFilterDraft';
import styles from './EditSearchFilterModalContent.css';

interface EditSearchFilterModalContentProps {
  initialFilter?: SearchFilter | Omit<SearchFilter, 'id'> | null;
  isSaving: boolean;
  saveError?: string | null;
  onSave: (filter: SearchFilter | Omit<SearchFilter, 'id'>) => void;
  onModalClose: () => void;
}

function EditSearchFilterModalContent({
  initialFilter,
  isSaving,
  saveError,
  onSave,
  onModalClose,
}: EditSearchFilterModalContentProps) {
  const {
    draft,
    isEditing,
    requiredTermsText,
    ignoredTermsText,
    excludedReleaseGroupsText,
    buildFilterPayload,
    handleNameChange,
    handleEnabledChange,
    handleActionChange,
    handleProtocolChange,
    handleFreeleechChange,
    handleRequireAllTermsChange,
    handleCriteriaTextChange,
    handleCriteriaNumberChange,
    handleRequiredTermsChange,
    handleIgnoredTermsChange,
    handleExcludedReleaseGroupsChange,
    handleToggleIndexer,
    handleToggleTag,
    handleToggleResolution,
    handleToggleSource,
    handleToggleVideoCodec,
    handleToggleAudioCodec,
    handleToggleAudioChannel,
    handleToggleHdrFormat,
    handleToggleLanguage,
    handleToggleExcludedResolution,
    handleToggleExcludedSource,
    handleToggleExcludedVideoCodec,
    handleToggleExcludedAudioCodec,
  } = useSearchFilterDraft(initialFilter);

  const handleSavePress = useCallback(() => {
    onSave(buildFilterPayload());
  }, [buildFilterPayload, onSave]);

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

        <SearchFilterGeneralSection
          name={draft.name}
          enabled={draft.enabled}
          action={draft.action}
          onNameChange={handleNameChange}
          onEnabledChange={handleEnabledChange}
          onActionChange={handleActionChange}
        />

        <SearchFilterMediaSection
          criteria={draft.criteria}
          onToggleResolution={handleToggleResolution}
          onToggleSource={handleToggleSource}
          onToggleVideoCodec={handleToggleVideoCodec}
          onToggleAudioCodec={handleToggleAudioCodec}
          onToggleAudioChannel={handleToggleAudioChannel}
          onToggleHdrFormat={handleToggleHdrFormat}
          onToggleLanguage={handleToggleLanguage}
        />

        <SearchFilterLimitsSection
          criteria={draft.criteria}
          onCriteriaTextChange={handleCriteriaTextChange}
          onCriteriaNumberChange={handleCriteriaNumberChange}
          onProtocolChange={handleProtocolChange}
          onFreeleechChange={handleFreeleechChange}
        />

        <SearchFilterTermsSection
          criteria={draft.criteria}
          requiredTermsText={requiredTermsText}
          ignoredTermsText={ignoredTermsText}
          excludedReleaseGroupsText={excludedReleaseGroupsText}
          onRequiredTermsChange={handleRequiredTermsChange}
          onRequireAllTermsChange={handleRequireAllTermsChange}
          onIgnoredTermsChange={handleIgnoredTermsChange}
          onExcludedReleaseGroupsChange={handleExcludedReleaseGroupsChange}
          onToggleExcludedResolution={handleToggleExcludedResolution}
          onToggleExcludedSource={handleToggleExcludedSource}
          onToggleExcludedVideoCodec={handleToggleExcludedVideoCodec}
          onToggleExcludedAudioCodec={handleToggleExcludedAudioCodec}
        />

        <SearchFilterScopeSection
          selectedIndexerIds={draft.indexerIds}
          selectedTags={draft.tags}
          onToggleIndexer={handleToggleIndexer}
          onToggleTag={handleToggleTag}
        />

        <SearchFilterTesterSection
          defaultIndexerId={draft.indexerIds[0] || 0}
          resetToken={initialFilter}
          buildFilterPayload={buildFilterPayload}
        />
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
