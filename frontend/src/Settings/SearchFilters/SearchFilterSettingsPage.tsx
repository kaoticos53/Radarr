import React, { useCallback, useState } from 'react';
import Alert from 'Components/Alert';
import Card from 'Components/Card';
import FieldSet from 'Components/FieldSet';
import Icon from 'Components/Icon';
import LoadingIndicator from 'Components/Loading/LoadingIndicator';
import ConfirmModal from 'Components/Modal/ConfirmModal';
import PageContent from 'Components/Page/PageContent';
import PageContentBody from 'Components/Page/PageContentBody';
import PageToolbarButton from 'Components/Page/Toolbar/PageToolbarButton';
import PageToolbarSeparator from 'Components/Page/Toolbar/PageToolbarSeparator';
import { icons, kinds } from 'Helpers/Props';
import SettingsToolbar from 'Settings/SettingsToolbar';
import translate from 'Utilities/String/translate';
import EditSearchFilterModal from './EditSearchFilterModal';
import { DEFAULT_SEARCH_FILTER, SearchFilter } from './SearchFilter';
import SearchFilterCard from './SearchFilterCard';
import {
  useDeleteSearchFilter,
  useSaveSearchFilter,
  useSearchFilters,
} from './useSearchFilters';
import styles from './SearchFilterSettingsPage.css';

function SearchFilterSettingsPage() {
  const { data: filters = [], isLoading, error } = useSearchFilters();
  const saveMutation = useSaveSearchFilter();
  const deleteMutation = useDeleteSearchFilter();

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingFilter, setEditingFilter] = useState<
    SearchFilter | Omit<SearchFilter, 'id'> | null
  >(null);
  const [deletingFilter, setDeletingFilter] = useState<SearchFilter | null>(
    null
  );

  const handleAddPress = useCallback(() => {
    saveMutation.reset();
    setEditingFilter(DEFAULT_SEARCH_FILTER);
    setIsEditModalOpen(true);
  }, [saveMutation]);

  const handleEditPress = useCallback(
    (filter: SearchFilter) => {
      saveMutation.reset();
      setEditingFilter(filter);
      setIsEditModalOpen(true);
    },
    [saveMutation]
  );

  const handleClonePress = useCallback(
    (filter: SearchFilter) => {
      saveMutation.reset();
      setEditingFilter({
        ...filter,
        id: 0,
        name: `${filter.name} - Copy`,
      });
      setIsEditModalOpen(true);
    },
    [saveMutation]
  );

  const handleToggleEnabled = useCallback(
    (filter: SearchFilter) => {
      saveMutation.mutate({
        ...filter,
        enabled: !filter.enabled,
      });
    },
    [saveMutation]
  );

  const handleEditModalClose = useCallback(() => {
    setIsEditModalOpen(false);
    setEditingFilter(null);
  }, []);

  const handleSave = useCallback(
    (filter: SearchFilter | Omit<SearchFilter, 'id'>) => {
      saveMutation.mutate(filter, {
        onSuccess: () => {
          setIsEditModalOpen(false);
          setEditingFilter(null);
        },
      });
    },
    [saveMutation]
  );

  const handleDeleteRequest = useCallback((filter: SearchFilter) => {
    setDeletingFilter(filter);
  }, []);

  const handleDeleteCancel = useCallback(() => {
    setDeletingFilter(null);
  }, []);

  const handleDeleteConfirm = useCallback(() => {
    if (!deletingFilter) {
      return;
    }

    deleteMutation.mutate(deletingFilter.id, {
      onSuccess: () => {
        setDeletingFilter(null);
      },
    });
  }, [deleteMutation, deletingFilter]);

  return (
    <PageContent title={translate('SearchFiltersSettings')}>
      <SettingsToolbar
        showSave={false}
        additionalButtons={
          <>
            <PageToolbarSeparator />

            <PageToolbarButton
              label={translate('AddSearchFilter')}
              iconName={icons.ADD}
              onPress={handleAddPress}
            />
          </>
        }
      />

      <PageContentBody>
        <FieldSet legend={translate('SearchFilters')}>
          {isLoading ? <LoadingIndicator /> : null}

          {!isLoading && error ? (
            <Alert kind={kinds.DANGER}>{error.message}</Alert>
          ) : null}

          {!isLoading && !error && filters.length === 0 ? (
            <Alert kind={kinds.INFO} className={styles.emptyAlert}>
              {translate('SearchFilterNoFilters')}
            </Alert>
          ) : null}

          {!isLoading && !error ? (
            <div className={styles.filters}>
              {filters.map((filter) => (
                <SearchFilterCard
                  key={filter.id}
                  filter={filter}
                  onEdit={handleEditPress}
                  onClone={handleClonePress}
                  onToggleEnabled={handleToggleEnabled}
                  onDelete={handleDeleteRequest}
                />
              ))}

              <Card className={styles.addCard} onPress={handleAddPress}>
                <div className={styles.center}>
                  <Icon name={icons.ADD} />
                </div>
              </Card>
            </div>
          ) : null}
        </FieldSet>

        <EditSearchFilterModal
          isOpen={isEditModalOpen}
          initialFilter={editingFilter}
          isSaving={saveMutation.isPending}
          saveError={saveMutation.error ? saveMutation.error.message : null}
          onSave={handleSave}
          onModalClose={handleEditModalClose}
        />

        <ConfirmModal
          isOpen={deletingFilter != null}
          kind={kinds.DANGER}
          title={translate('DeleteSearchFilter')}
          message={translate('DeleteSearchFilterMessageText', {
            name: deletingFilter?.name || '',
          })}
          confirmLabel={translate('Delete')}
          isSpinning={deleteMutation.isPending}
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
        />
      </PageContentBody>
    </PageContent>
  );
}

export default SearchFilterSettingsPage;
