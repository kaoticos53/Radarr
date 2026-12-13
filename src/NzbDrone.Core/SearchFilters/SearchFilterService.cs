using System.Collections.Generic;
using System.Linq;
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

        public SearchFilterService(ISearchFilterRepository repository)
        {
            _repository = repository;
        }

        public List<SearchFilter> All()
        {
            return _repository.All().ToList();
        }

        public SearchFilter GetById(int id)
        {
            return _repository.Get(id);
        }

        public List<SearchFilter> EnabledFor(HashSet<int> movieTags, int indexerId)
        {
            return _repository.All()
                .Where(f => f.Enabled &&
                            (f.IndexerIds.Empty() || f.IndexerIds.Contains(indexerId)) &&
                            (f.Tags.Empty() || (movieTags != null && f.Tags.Intersect(movieTags).Any())))
                .ToList();
        }

        public SearchFilter Insert(SearchFilter filter)
        {
            return _repository.Insert(filter);
        }

        public SearchFilter Update(SearchFilter filter)
        {
            return _repository.Update(filter);
        }

        public void Delete(int id)
        {
            _repository.Delete(id);
        }
    }
}
