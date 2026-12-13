using System.Collections.Generic;
using NzbDrone.Core.Datastore;

namespace NzbDrone.Core.SearchFilters
{
    public class SearchFilter : ModelBase
    {
        public SearchFilter()
        {
            Enabled = true;
            Action = SearchFilterAction.Hide;
            Criteria = new SearchFilterCriteria();
            IndexerIds = new HashSet<int>();
            Tags = new HashSet<int>();
        }

        public string Name { get; set; }
        public bool Enabled { get; set; }
        public SearchFilterAction Action { get; set; }
        public SearchFilterCriteria Criteria { get; set; }
        public HashSet<int> IndexerIds { get; set; }
        public HashSet<int> Tags { get; set; }
    }
}
