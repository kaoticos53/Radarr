using NzbDrone.Core.Datastore;
using NzbDrone.Core.Messaging.Events;

namespace NzbDrone.Core.SearchFilters
{
    public interface ISearchFilterRepository : IBasicRepository<SearchFilter>
    {
    }

    public class SearchFilterRepository : BasicRepository<SearchFilter>, ISearchFilterRepository
    {
        public SearchFilterRepository(IMainDatabase database, IEventAggregator eventAggregator)
            : base(database, eventAggregator)
        {
        }
    }
}
