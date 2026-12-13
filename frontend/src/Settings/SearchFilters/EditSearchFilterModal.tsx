import React from 'react';
import Modal from 'Components/Modal/Modal';
import { sizes } from 'Helpers/Props';
import EditSearchFilterModalContent from './EditSearchFilterModalContent';
import { SearchFilter } from './SearchFilter';

interface EditSearchFilterModalProps {
  isOpen: boolean;
  initialFilter?: SearchFilter | Omit<SearchFilter, 'id'> | null;
  isSaving: boolean;
  saveError?: string | null;
  onSave: (filter: SearchFilter | Omit<SearchFilter, 'id'>) => void;
  onModalClose: () => void;
}

function EditSearchFilterModal({
  isOpen,
  initialFilter,
  isSaving,
  saveError,
  onSave,
  onModalClose,
}: EditSearchFilterModalProps) {
  return (
    <Modal isOpen={isOpen} size={sizes.LARGE} onModalClose={onModalClose}>
      <EditSearchFilterModalContent
        initialFilter={initialFilter}
        isSaving={isSaving}
        saveError={saveError}
        onSave={onSave}
        onModalClose={onModalClose}
      />
    </Modal>
  );
}

export default EditSearchFilterModal;
