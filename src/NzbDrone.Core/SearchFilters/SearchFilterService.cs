using System.Collections.Generic;
using System.Linq;
using NzbDrone.Common.Cache;
using NzbDrone.Common.Extensions;

namespace NzbDrone.Core.SearchFilters
{
    public interface ISearchFilterService
    {
        List<SearchFilter> All();
        SearchFilter GetById(int id);
        List<SearchFilter> EnabledFor(HashSet<int> movieTags, int indexerId);
        SearchFilter Insert(SearchFilter filter);
        SearchFilter Update(SearchFilter filter);
        void Delete(int id);
    }

    public class SearchFilterService : ISearchFilterService
    {
        private readonly ISearchFilterRepository _repository;
        private readonly ICached<Dictionary<int, SearchFilter>> _cache;

        public SearchFilterService(ISearchFilterRepository repository, ICacheManager cacheManager)
        {
            _repository = repository;
            _cache = cacheManager.GetCache<Dictionary<int, SearchFilter>>(typeof(SearchFilter), "searchFilters");
        }

        private Dictionary<int, SearchFilter> AllDictionary()
        {
            return _cache.Get("all", () => _repository.All().ToDictionary(f => f.Id));
        }

        public List<SearchFilter> All()
        {
            return AllDictionary().Values.ToList();
        }

        public SearchFilter GetById(int id)
        {
            return AllDictionary().TryGetValue(id, out var filter) ? filter : _repository.Get(id);
        }

        public List<SearchFilter> EnabledFor(HashSet<int> movieTags, int indexerId)
        {
            return AllDictionary().Values
                .Where(f => f.Enabled &&
                            (f.IndexerIds.Empty() || f.IndexerIds.Contains(indexerId)) &&
                            (f.Tags.Empty() || (movieTags != null && f.Tags.Intersect(movieTags).Any())))
                .ToList();
        }

        public SearchFilter Insert(SearchFilter filter)
        {
            var created = _repository.Insert(filter);
            _cache.Clear();

            return created;
        }

        public SearchFilter Update(SearchFilter filter)
        {
            var updated = _repository.Update(filter);
            _cache.Clear();

            return updated;
        }

        public void Delete(int id)
        {
            _repository.Delete(id);
            _cache.Clear();
        }
    }
}
