import { createAction } from 'redux-actions';
import { batchActions } from 'redux-batched-actions';
import { filterBuilderTypes, filterBuilderValueTypes, filterTypePredicates, filterTypes, sortDirections } from 'Helpers/Props';
import { createThunk, handleThunks } from 'Store/thunks';
import sortByProp from 'Utilities/Array/sortByProp';
import createAjaxRequest from 'Utilities/createAjaxRequest';
import translate from 'Utilities/String/translate';
import { set, update, updateItem } from './baseActions';
import createHandleActions from './Creators/createHandleActions';
import createSetClientSideCollectionFilterReducer from './Creators/Reducers/createSetClientSideCollectionFilterReducer';
import createSetClientSideCollectionSortReducer from './Creators/Reducers/createSetClientSideCollectionSortReducer';

//
// Variables

export const section = 'releases';

let abortCurrentRequest = null;

//
// State

export const defaultState = {
  isFetching: false,
  isPopulated: false,
  error: null,
  items: [],
  hiddenCount: 0,
  sortKey: 'releaseWeight',
  sortDirection: sortDirections.ASCENDING,
  sortPredicates: {
    age: function(item, direction) {
      return item.ageMinutes;
    },

    peers: function(item, direction) {
      const seeders = item.seeders || 0;
      const leechers = item.leechers || 0;

      return seeders * 1000000 + leechers;
    },

    languages: function(item, direction) {
      if (item.languages.length > 1) {
        return 10000;
      }

      return item.languages[0]?.id ?? 0;
    },

    indexerFlags: function(item, direction) {
      const indexerFlags = item.indexerFlags;
      const releaseWeight = item.releaseWeight;

      if (indexerFlags.length === 0) {
        return releaseWeight + 1000000;
      }

      return releaseWeight;
    },

    rejections: function(item, direction) {
      const rejections = item.rejections;
      const releaseWeight = item.releaseWeight;

      if (rejections.length !== 0) {
        return releaseWeight + 1000000;
      }

      return releaseWeight;
    }
  },

  filters: [
    {
      key: 'all',
      label: () => translate('All'),
      filters: []
    },
    {
      key: 'approved',
      label: () => translate('ApprovedOnly'),
      filters: [
        {
          key: 'approved',
          value: true,
          type: filterTypes.EQUAL
        }
      ]
    },
    {
      key: 'freeleech',
      label: () => translate('FreeleechOnly'),
      filters: [
        {
          key: 'indexerFlags',
          value: 'G_Freeleech',
          type: filterTypes.CONTAINS
        }
      ]
    }
  ],

  filterPredicates: {
    quality: function(item, value, type) {
      const qualityId = item.quality.quality.id;

      if (type === filterTypes.EQUAL) {
        return qualityId === value;
      }

      if (type === filterTypes.NOT_EQUAL) {
        return qualityId !== value;
      }

      // Default to false
      return false;
    },

    languages: function(item, filterValue, type) {
      const predicate = filterTypePredicates[type];

      const languages = item.languages.map((language) => language.name);

      return predicate(languages, filterValue);
    },

    peers: function(item, value, type) {
      const predicate = filterTypePredicates[type];
      const seeders = item.seeders || 0;
      const leechers = item.leechers || 0;

      return predicate(seeders + leechers, value);
    },

    rejectionCount: function(item, value, type) {
      const rejectionCount = item.rejections.length;

      switch (type) {
        case filterTypes.EQUAL:
          return rejectionCount === value;

        case filterTypes.GREATER_THAN:
          return rejectionCount > value;

        case filterTypes.GREATER_THAN_OR_EQUAL:
          return rejectionCount >= value;

        case filterTypes.LESS_THAN:
          return rejectionCount < value;

        case filterTypes.LESS_THAN_OR_EQUAL:
          return rejectionCount <= value;

        case filterTypes.NOT_EQUAL:
          return rejectionCount !== value;

        default:
          return false;
      }
    },

    approved: function(item, value, type) {
      const isApproved = item.approved ?? (item.rejections || []).length === 0;

      if (type === filterTypes.EQUAL) {
        return isApproved === value;
      }

      if (type === filterTypes.NOT_EQUAL) {
        return isApproved !== value;
      }

      return false;
    },

    customFormats: function(item, filterValue, type) {
      const predicate = filterTypePredicates[type];
      const names = (item.customFormats || []).map((cf) => cf.name);

      return predicate(names, filterValue);
    },

    indexerFlags: function(item, filterValue, type) {
      const predicate = filterTypePredicates[type];
      const flags = item.indexerFlags || [];

      return predicate(flags, filterValue);
    },

    rejections: function(item, filterValue, type) {
      const predicate = filterTypePredicates[type];
      const rejectionText = (item.rejections || []).join(' ');

      return predicate(rejectionText, filterValue);
    },

    resolution: function(item, value, type) {
      const resolution = item.resolution ?? item.quality?.quality?.resolution ?? 0;

      if (type === filterTypes.EQUAL) {
        return resolution === value;
      }

      if (type === filterTypes.NOT_EQUAL) {
        return resolution !== value;
      }

      return false;
    },

    source: function(item, filterValue, type) {
      const predicate = filterTypePredicates[type];
      const source = item.source ?? item.quality?.quality?.source ?? '';

      return predicate(source, filterValue);
    },

    hdrFormats: function(item, filterValue, type) {
      const predicate = filterTypePredicates[type];
      const hdrFormats = item.hdrFormats || [];

      return predicate(hdrFormats, filterValue);
    },

    historyFailed: function(item, value, type) {
      const hasFailed = Boolean(item.history && item.history.failed);

      if (type === filterTypes.EQUAL) {
        return hasFailed === value;
      }

      if (type === filterTypes.NOT_EQUAL) {
        return hasFailed !== value;
      }

      return false;
    }
  },

  filterBuilderProps: [
    {
      name: 'title',
      label: () => translate('Title'),
      type: filterBuilderTypes.STRING
    },
    {
      name: 'age',
      label: () => translate('Age'),
      type: filterBuilderTypes.NUMBER
    },
    {
      name: 'protocol',
      label: () => translate('Protocol'),
      type: filterBuilderTypes.EXACT,
      valueType: filterBuilderValueTypes.PROTOCOL
    },
    {
      name: 'indexerId',
      label: () => translate('Indexer'),
      type: filterBuilderTypes.EXACT,
      valueType: filterBuilderValueTypes.INDEXER
    },
    {
      name: 'size',
      label: () => translate('Size'),
      type: filterBuilderTypes.NUMBER,
      valueType: filterBuilderValueTypes.BYTES
    },
    {
      name: 'seeders',
      label: () => translate('Seeders'),
      type: filterBuilderTypes.NUMBER
    },
    {
      name: 'peers',
      label: () => translate('Peers'),
      type: filterBuilderTypes.NUMBER
    },
    {
      name: 'quality',
      label: () => translate('Quality'),
      type: filterBuilderTypes.EXACT,
      valueType: filterBuilderValueTypes.QUALITY
    },
    {
      name: 'languages',
      label: () => translate('Languages'),
      type: filterBuilderTypes.ARRAY,
      optionsSelector: function(items) {
        const genreList = items.reduce((acc, release) => {
          release.languages.forEach((language) => {
            acc.push({
              id: language.name,
              name: language.name
            });
          });

          return acc;
        }, []);

        return genreList.sort(sortByProp('name'));
      }
    },
    {
      name: 'customFormatScore',
      label: () => translate('CustomFormatScore'),
      type: filterBuilderTypes.NUMBER
    },
    {
      name: 'rejectionCount',
      label: () => translate('RejectionCount'),
      type: filterBuilderTypes.NUMBER
    },
    {
      name: 'movieRequested',
      label: () => translate('MovieRequested'),
      type: filterBuilderTypes.EXACT,
      valueType: filterBuilderValueTypes.BOOL
    },
    {
      name: 'approved',
      label: () => translate('ApprovedOnly'),
      type: filterBuilderTypes.EXACT,
      valueType: filterBuilderValueTypes.BOOL
    },
    {
      name: 'resolution',
      label: () => translate('Resolution'),
      type: filterBuilderTypes.EXACT,
      optionsSelector: function(items) {
        const seen = new Set();

        const list = items.reduce((acc, release) => {
          const res = release.resolution ?? release.quality?.quality?.resolution ?? 0;

          if (res > 0 && !seen.has(res)) {
            seen.add(res);
            acc.push({
              id: res,
              name: `${res}p`
            });
          }

          return acc;
        }, []);

        return list.sort((a, b) => b.id - a.id);
      }
    },
    {
      name: 'source',
      label: () => translate('Source'),
      type: filterBuilderTypes.EXACT,
      optionsSelector: function(items) {
        const seen = new Set();

        const list = items.reduce((acc, release) => {
          const src = release.source ?? release.quality?.quality?.source;

          if (src && !seen.has(src)) {
            seen.add(src);
            acc.push({
              id: src,
              name: src
            });
          }

          return acc;
        }, []);

        return list.sort(sortByProp('name'));
      }
    },
    {
      name: 'videoCodec',
      label: () => translate('VideoCodec'),
      type: filterBuilderTypes.STRING
    },
    {
      name: 'audioCodec',
      label: () => translate('AudioCodec'),
      type: filterBuilderTypes.STRING
    },
    {
      name: 'hdrFormats',
      label: () => translate('HdrFormat'),
      type: filterBuilderTypes.ARRAY,
      optionsSelector: function(items) {
        const seen = new Set();

        const list = items.reduce((acc, release) => {
          (release.hdrFormats || []).forEach((hdr) => {
            if (!seen.has(hdr)) {
              seen.add(hdr);
              acc.push({
                id: hdr,
                name: hdr
              });
            }
          });

          return acc;
        }, []);

        return list.sort(sortByProp('name'));
      }
    },
    {
      name: 'customFormats',
      label: () => translate('CustomFormats'),
      type: filterBuilderTypes.ARRAY,
      optionsSelector: function(items) {
        const seen = new Set();

        const list = items.reduce((acc, release) => {
          (release.customFormats || []).forEach((cf) => {
            if (!seen.has(cf.name)) {
              seen.add(cf.name);
              acc.push({
                id: cf.name,
                name: cf.name
              });
            }
          });

          return acc;
        }, []);

        return list.sort(sortByProp('name'));
      }
    },
    {
      name: 'indexerFlags',
      label: () => translate('IndexerFlags'),
      type: filterBuilderTypes.ARRAY,
      optionsSelector: function(items) {
        const seen = new Set();

        const list = items.reduce((acc, release) => {
          (release.indexerFlags || []).forEach((flag) => {
            if (!seen.has(flag)) {
              seen.add(flag);
              acc.push({
                id: flag,
                name: flag
              });
            }
          });

          return acc;
        }, []);

        return list.sort(sortByProp('name'));
      }
    },
    {
      name: 'releaseGroup',
      label: () => translate('ReleaseGroup'),
      type: filterBuilderTypes.STRING
    },
    {
      name: 'edition',
      label: () => translate('Edition'),
      type: filterBuilderTypes.STRING
    },
    {
      name: 'rejections',
      label: () => translate('Rejections'),
      type: filterBuilderTypes.STRING
    }
  ],
  selectedFilterKey: 'all'

};

export const persistState = [
  'releases.customFilters',
  'releases.selectedFilterKey'
];

//
// Actions Types

export const FETCH_RELEASES = 'releases/fetchReleases';
export const CANCEL_FETCH_RELEASES = 'releases/cancelFetchReleases';
export const SET_RELEASES_SORT = 'releases/setReleasesSort';
export const CLEAR_RELEASES = 'releases/clearReleases';
export const GRAB_RELEASE = 'releases/grabRelease';
export const UPDATE_RELEASE = 'releases/updateRelease';
export const SET_RELEASES_FILTER = 'releases/setMovieReleasesFilter';

//
// Action Creators

export const fetchReleases = createThunk(FETCH_RELEASES);
export const cancelFetchReleases = createThunk(CANCEL_FETCH_RELEASES);
export const setReleasesSort = createAction(SET_RELEASES_SORT);
export const clearReleases = createAction(CLEAR_RELEASES);
export const grabRelease = createThunk(GRAB_RELEASE);
export const updateRelease = createAction(UPDATE_RELEASE);
export const setReleasesFilter = createAction(SET_RELEASES_FILTER);

//
// Action Handlers

export const actionHandlers = handleThunks({

  [FETCH_RELEASES]: function(getState, payload, dispatch) {
    dispatch(set({ section, isFetching: true }));

    const {
      id,
      ...otherPayload
    } = payload;

    const { request, abortRequest } = createAjaxRequest({
      url: id == null ? '/release' : `/release/${id}`,
      data: otherPayload,
      traditional: true
    });

    request.done((data, _textStatus, jqXHR) => {
      const headerValue = jqXHR && jqXHR.getResponseHeader ?
        jqXHR.getResponseHeader('X-Radarr-Hidden-Release-Count') :
        null;
      const hiddenCount = Number.parseInt(headerValue || '0') || 0;

      dispatch(batchActions([
        id == null ? update({ section, data }) : updateItem({ section, ...data }),

        set({
          section,
          isFetching: false,
          isPopulated: true,
          error: null,
          hiddenCount
        })
      ]));
    });

    request.fail((xhr) => {
      dispatch(set({
        section,
        isFetching: false,
        isPopulated: false,
        error: xhr.aborted ? null : xhr,
        hiddenCount: 0
      }));
    });

    abortCurrentRequest = abortRequest;
  },

  [CANCEL_FETCH_RELEASES]: function(getState, payload, dispatch) {
    if (abortCurrentRequest) {
      abortCurrentRequest = abortCurrentRequest();
    }
  },

  [GRAB_RELEASE]: function(getState, payload, dispatch) {
    const guid = payload.guid;

    dispatch(updateRelease({ guid, isGrabbing: true }));

    const promise = createAjaxRequest({
      url: '/release',
      method: 'POST',
      dataType: 'json',
      contentType: 'application/json',
      data: JSON.stringify(payload)
    }).request;

    promise.done((data) => {
      dispatch(updateRelease({
        guid,
        isGrabbing: false,
        isGrabbed: true,
        grabError: null
      }));
    });

    promise.fail((xhr) => {
      const grabError = xhr.responseJSON && xhr.responseJSON.message || 'Failed to add to download queue';

      dispatch(updateRelease({
        guid,
        isGrabbing: false,
        isGrabbed: false,
        grabError
      }));
    });
  }
});

//
// Reducers

export const reducers = createHandleActions({

  [CLEAR_RELEASES]: (state) => {
    const {
      selectedFilterKey,
      ...otherDefaultState
    } = defaultState;

    return Object.assign({}, state, otherDefaultState);
  },

  [UPDATE_RELEASE]: (state, { payload }) => {
    const guid = payload.guid;
    const newState = Object.assign({}, state);
    const items = newState.items;
    const index = items.findIndex((item) => item.guid === guid);

    // Don't try to update if there isn't a matching item (the user closed the modal)
    if (index >= 0) {
      const item = Object.assign({}, items[index], payload);

      newState.items = [...items];
      newState.items.splice(index, 1, item);
    }

    return newState;
  },

  [SET_RELEASES_FILTER]: createSetClientSideCollectionFilterReducer(section),
  [SET_RELEASES_SORT]: createSetClientSideCollectionSortReducer(section)

}, defaultState, section);
