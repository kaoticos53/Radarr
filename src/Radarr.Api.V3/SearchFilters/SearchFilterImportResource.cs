using System.Collections.Generic;

namespace Radarr.Api.V3.SearchFilters
{
    public class SearchFilterImportRequestResource
    {
        public SearchFilterImportRequestResource()
        {
            Filters = new List<SearchFilterResource>();
        }

        public List<SearchFilterResource> Filters { get; set; }
        public string ConflictResolution { get; set; }
    }

    public class SearchFilterImportResultResource
    {
        public SearchFilterImportResultResource()
        {
            Errors = new List<string>();
            Filters = new List<SearchFilterResource>();
        }

        public int Imported { get; set; }
        public int Updated { get; set; }
        public int Skipped { get; set; }
        public List<string> Errors { get; set; }
        public List<SearchFilterResource> Filters { get; set; }
    }
}
