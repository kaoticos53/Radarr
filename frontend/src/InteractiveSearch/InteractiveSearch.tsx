import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AppState from 'App/State/AppState';
import ClientSideCollectionAppState from 'App/State/ClientSideCollectionAppState';
import ReleasesAppState from 'App/State/ReleasesAppState';
import Alert from 'Components/Alert';
import Icon from 'Components/Icon';
import Button from 'Components/Link/Button';
import Link from 'Components/Link/Link';
import LoadingIndicator from 'Components/Loading/LoadingIndicator';
import FilterMenu from 'Components/Menu/FilterMenu';
import PageMenuButton from 'Components/Menu/PageMenuButton';
import Column from 'Components/Table/Column';
import Table from 'Components/Table/Table';
import TableBody from 'Components/Table/TableBody';
import { align, icons, kinds, sizes, sortDirections } from 'Helpers/Props';
import { SortDirection } from 'Helpers/Props/sortDirections';
import EditSearchFilterModal from 'Settings/SearchFilters/EditSearchFilterModal';
import { SearchFilter } from 'Settings/SearchFilters/SearchFilter';
import { useSaveSearchFilter } from 'Settings/SearchFilters/useSearchFilters';
import { saveCustomFilter } from 'Store/Actions/customFilterActions';
import {
  fetchReleases,
  grabRelease,
  setReleasesFilter,
  setReleasesSort,
} from 'Store/Actions/releaseActions';
import { fetchIndexers } from 'Store/Actions/settingsActions';
import createClientSideCollectionSelector from 'Store/Selectors/createClientSideCollectionSelector';
import getErrorMessage from 'Utilities/Object/getErrorMessage';
import translate from 'Utilities/String/translate';
import InteractiveSearchAdvancedFilter from './AdvancedFilter/InteractiveSearchAdvancedFilter';
import {
  applyReleaseAdvancedFilter,
  convertAdvancedFilterToCustomFilters,
  convertAdvancedFilterToSearchFilter,
  DEFAULT_ADVANCED_FILTER_STATE,
  ReleaseAdvancedFilterState,
} from './AdvancedFilter/releaseAdvancedFilter';
import InteractiveSearchFilterModal from './InteractiveSearchFilterModal';
import InteractiveSearchPayload from './InteractiveSearchPayload';
import InteractiveSearchRow from './InteractiveSearchRow';
import styles from './InteractiveSearch.css';

const columns: Column[] = [
  {
    name: 'protocol',
    label: () => translate('Source'),
    isSortable: true,
    isVisible: true,
  },
  {
    name: 'age',
    label: () => translate('Age'),
    isSortable: true,
    isVisible: true,
  },
  {
    name: 'title',
    label: () => translate('Title'),
    isSortable: true,
    isVisible: true,
  },
  {
    name: 'indexer',
    label: () => translate('Indexer'),
    isSortable: true,
    isVisible: true,
  },
  {
    name: 'history',
    label: () => translate('History'),
    isSortable: true,
    fixedSortDirection: sortDirections.ASCENDING,
    isVisible: true,
  },
  {
    name: 'size',
    label: () => translate('Size'),
    isSortable: true,
    isVisible: true,
  },
  {
    name: 'peers',
    label: () => translate('Peers'),
    isSortable: true,
    isVisible: true,
  },
  {
    name: 'languages',
    label: () => translate('Language'),
    isSortable: true,
    isVisible: true,
  },
  {
    name: 'qualityWeight',
    label: () => translate('Quality'),
    isSortable: true,
    isVisible: true,
  },
  {
    name: 'customFormatScore',
    label: React.createElement(Icon, {
      name: icons.SCORE,
      title: () => translate('CustomFormatScore'),
    }),
    isSortable: true,
    isVisible: true,
  },
  {
    name: 'indexerFlags',
    label: React.createElement(Icon, {
      name: icons.FLAG,
      title: () => translate('IndexerFlags'),
    }),
    isSortable: true,
    isVisible: true,
  },
  {
    name: 'rejections',
    label: React.createElement(Icon, {
      name: icons.DANGER,
      title: () => translate('Rejections'),
    }),
    isSortable: true,
    fixedSortDirection: sortDirections.ASCENDING,
    isVisible: true,
  },
  {
    name: 'releaseWeight',
    label: React.createElement(Icon, { name: icons.DOWNLOAD }),
    isSortable: true,
    fixedSortDirection: sortDirections.ASCENDING,
    isVisible: true,
  },
];

interface InteractiveSearchProps {
  searchPayload: InteractiveSearchPayload;
}

function InteractiveSearch({ searchPayload }: InteractiveSearchProps) {
  const {
    isFetching,
    isPopulated,
    error,
    items,
    totalItems,
    selectedFilterKey,
    filters,
    customFilters,
    sortKey,
    sortDirection,
  }: ReleasesAppState & ClientSideCollectionAppState = useSelector(
    createClientSideCollectionSelector('releases')
  );

  const {
    items: availableIndexers,
    isPopulated: isIndexersPopulated,
    isFetching: isIndexersFetching,
  } = useSelector((state: AppState) => state.settings.indexers);
  const hiddenCount = useSelector(
    (state: AppState) => state.releases.hiddenCount ?? 0
  );

  const saveSearchFilterMutation = useSaveSearchFilter();

  const [advancedFilter, setAdvancedFilter] =
    useState<ReleaseAdvancedFilterState>(DEFAULT_ADVANCED_FILTER_STATE);
  const [selectedSearchIndexerIds, setSelectedSearchIndexerIds] = useState<
    number[]
  >([]);
  const [includeHidden, setIncludeHidden] = useState(false);
  const [isSearchFilterModalOpen, setIsSearchFilterModalOpen] = useState(false);
  const [draftSearchFilter, setDraftSearchFilter] = useState<Omit<
    SearchFilter,
    'id'
  > | null>(null);

  const dispatch = useDispatch();

  const filteredItems = useMemo(
    () => applyReleaseAdvancedFilter(items, advancedFilter),
    [items, advancedFilter]
  );

  const handleFilterSelect = useCallback(
    (selectedFilterKey: string | number) => {
      dispatch(setReleasesFilter({ selectedFilterKey }));
    },
    [dispatch]
  );

  const handleSortPress = useCallback(
    (sortKey: string, sortDirection?: SortDirection) => {
      dispatch(setReleasesSort({ sortKey, sortDirection }));
    },
    [dispatch]
  );

  const handleGrabPress = useCallback(
    (payload: object) => {
      dispatch(grabRelease(payload));
    },
    [dispatch]
  );

  const handleSearchSelectedIndexers = useCallback(() => {
    const payload: InteractiveSearchPayload = {
      ...searchPayload,
      ...(selectedSearchIndexerIds.length > 0
        ? { indexerIds: selectedSearchIndexerIds }
        : {}),
      ...(includeHidden ? { includeHidden: true } : {}),
    };

    dispatch(fetchReleases(payload));
  }, [dispatch, includeHidden, searchPayload, selectedSearchIndexerIds]);

  const handleIncludeHiddenChange = useCallback(
    (nextIncludeHidden: boolean) => {
      setIncludeHidden(nextIncludeHidden);

      const payload: InteractiveSearchPayload = {
        ...searchPayload,
        ...(selectedSearchIndexerIds.length > 0
          ? { indexerIds: selectedSearchIndexerIds }
          : {}),
        ...(nextIncludeHidden ? { includeHidden: true } : {}),
      };

      dispatch(fetchReleases(payload));
    },
    [dispatch, searchPayload, selectedSearchIndexerIds]
  );

  const handleSaveCustomFilter = useCallback(
    (label: string) => {
      const filters = convertAdvancedFilterToCustomFilters(advancedFilter);

      if (filters.length === 0) {
        return;
      }

      dispatch(
        saveCustomFilter({
          type: 'releases',
          label,
          filters,
        })
      );
    },
    [advancedFilter, dispatch]
  );

  const handleShowHiddenPress = useCallback(() => {
    handleIncludeHiddenChange(true);
  }, [handleIncludeHiddenChange]);

  const handleOpenSaveAsSearchFilter = useCallback(() => {
    saveSearchFilterMutation.reset();
    setDraftSearchFilter(
      convertAdvancedFilterToSearchFilter(
        advancedFilter,
        selectedSearchIndexerIds
      )
    );
    setIsSearchFilterModalOpen(true);
  }, [advancedFilter, saveSearchFilterMutation, selectedSearchIndexerIds]);

  const handleCloseSearchFilterModal = useCallback(() => {
    setIsSearchFilterModalOpen(false);
    setDraftSearchFilter(null);
  }, []);

  const handleSaveAsSearchFilter = useCallback(
    (filter: SearchFilter | Omit<SearchFilter, 'id'>) => {
      saveSearchFilterMutation.mutate(filter, {
        onSuccess: () => {
          setIsSearchFilterModalOpen(false);
          setDraftSearchFilter(null);
          handleSearchSelectedIndexers();
        },
      });
    },
    [handleSearchSelectedIndexers, saveSearchFilterMutation]
  );

  useEffect(
    () => {
      // Only fetch releases if they are not already being fetched and not yet populated.

      if (!isFetching && !isPopulated) {
        dispatch(fetchReleases(searchPayload));
      }

      if (!isIndexersFetching && !isIndexersPopulated) {
        dispatch(fetchIndexers());
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const errorMessage = getErrorMessage(error);

  return (
    <div>
      <div className={styles.filterMenuContainer}>
        <FilterMenu
          alignMenu={align.RIGHT}
          selectedFilterKey={selectedFilterKey}
          filters={filters}
          customFilters={customFilters}
          buttonComponent={PageMenuButton}
          filterModalConnectorComponent={InteractiveSearchFilterModal}
          filterModalConnectorComponentProps={{ type: 'movies' }}
          onFilterSelect={handleFilterSelect}
        />
      </div>

      <InteractiveSearchAdvancedFilter
        releases={items}
        filteredCount={filteredItems.length}
        totalCount={totalItems}
        isFetching={isFetching}
        availableIndexers={availableIndexers}
        selectedSearchIndexerIds={selectedSearchIndexerIds}
        includeHidden={includeHidden}
        filterState={advancedFilter}
        onFilterChange={setAdvancedFilter}
        onSelectedSearchIndexersChange={setSelectedSearchIndexerIds}
        onIncludeHiddenChange={handleIncludeHiddenChange}
        onSearchSelectedIndexers={handleSearchSelectedIndexers}
        onSaveCustomFilter={handleSaveCustomFilter}
        onSaveAsSearchFilter={handleOpenSaveAsSearchFilter}
      />

      {!isFetching && isPopulated && !includeHidden && hiddenCount > 0 ? (
        <Alert kind={kinds.INFO} className={styles.alert}>
          <div className={styles.hiddenBanner}>
            <span>
              {translate('HiddenBySearchFiltersMessage', {
                count: hiddenCount,
              })}
            </span>
            <div className={styles.hiddenBannerActions}>
              <Button
                kind={kinds.DEFAULT}
                size={sizes.SMALL}
                onPress={handleShowHiddenPress}
              >
                {translate('ShowHiddenReleases')}
              </Button>
              <Link className={styles.manageLink} to="/settings/searchfilters">
                {translate('ManageSearchFilters')}
              </Link>
            </div>
          </div>
        </Alert>
      ) : null}

      {isFetching ? <LoadingIndicator /> : null}

      {!isFetching && error ? (
        <Alert kind={kinds.DANGER} className={styles.alert}>
          {errorMessage ? (
            <>
              {translate('InteractiveSearchResultsFailedErrorMessage', {
                message:
                  errorMessage.charAt(0).toLowerCase() + errorMessage.slice(1),
              })}
            </>
          ) : (
            translate('MovieSearchResultsLoadError')
          )}
        </Alert>
      ) : null}

      {!isFetching && isPopulated && !totalItems ? (
        <Alert kind={kinds.INFO} className={styles.alert}>
          {translate('NoResultsFound')}
        </Alert>
      ) : null}

      {!!totalItems && isPopulated && !filteredItems.length ? (
        <Alert kind={kinds.WARNING} className={styles.alert}>
          {translate('AllResultsHiddenFilter')}
        </Alert>
      ) : null}

      {isPopulated && !!filteredItems.length ? (
        <Table
          columns={columns}
          sortKey={sortKey}
          sortDirection={sortDirection}
          onSortPress={handleSortPress}
        >
          <TableBody>
            {filteredItems.map((item) => {
              return (
                <InteractiveSearchRow
                  key={`${item.indexerId}-${item.guid}`}
                  {...item}
                  searchPayload={searchPayload}
                  onGrabPress={handleGrabPress}
                />
              );
            })}
          </TableBody>
        </Table>
      ) : null}

      {totalItems !== filteredItems.length && !!filteredItems.length ? (
        <Alert kind={kinds.INFO} className={styles.alert}>
          {translate('SomeResultsHiddenFilter')}
        </Alert>
      ) : null}

      <EditSearchFilterModal
        isOpen={isSearchFilterModalOpen}
        initialFilter={draftSearchFilter}
        isSaving={saveSearchFilterMutation.isPending}
        saveError={saveSearchFilterMutation.error?.message ?? null}
        onSave={handleSaveAsSearchFilter}
        onModalClose={handleCloseSearchFilterModal}
      />
    </div>
  );
}

export default InteractiveSearch;
