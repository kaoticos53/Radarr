using System.Collections.Generic;
using System.Linq;
using NzbDrone.Core.Indexers;
using NzbDrone.Core.SearchFilters;
using Radarr.Http.REST;

namespace Radarr.Api.V3.SearchFilters
{
    public class SearchFilterCriteriaResource
    {
        public SearchFilterCriteriaResource()
        {
            Resolutions = new List<int>();
            Sources = new List<string>();
            VideoCodecs = new List<string>();
            AudioCodecs = new List<string>();
            AudioChannels = new List<string>();
            HdrFormats = new List<string>();
            Languages = new List<string>();
            LanguageIds = new List<int>();
            ExcludedResolutions = new List<int>();
            ExcludedSources = new List<string>();
            ExcludedVideoCodecs = new List<string>();
            ExcludedAudioCodecs = new List<string>();
            ExcludedReleaseGroups = new List<string>();
            RequiredTerms = new List<string>();
            IgnoredTerms = new List<string>();
        }

        public List<int> Resolutions { get; set; }
        public List<int> ExcludedResolutions { get; set; }
        public List<string> Sources { get; set; }
        public List<string> ExcludedSources { get; set; }
        public List<string> VideoCodecs { get; set; }
        public List<string> ExcludedVideoCodecs { get; set; }
        public List<string> AudioCodecs { get; set; }
        public List<string> ExcludedAudioCodecs { get; set; }
        public List<string> AudioChannels { get; set; }
        public List<string> HdrFormats { get; set; }
        public List<string> Languages { get; set; }
        public List<int> LanguageIds { get; set; }
        public string Edition { get; set; }
        public string ReleaseGroup { get; set; }
        public List<string> ExcludedReleaseGroups { get; set; }
        public double? MinSizeGb { get; set; }
        public double? MaxSizeGb { get; set; }
        public int? MinSeeders { get; set; }
        public int? MaxAgeDays { get; set; }
        public DownloadProtocol? Protocol { get; set; }
        public bool FreeleechOnly { get; set; }
        public List<string> RequiredTerms { get; set; }
        public bool RequireAllTerms { get; set; }
        public List<string> IgnoredTerms { get; set; }
    }

    public class SearchFilterResource : RestResource
    {
        public SearchFilterResource()
        {
            Criteria = new SearchFilterCriteriaResource();
            IndexerIds = new HashSet<int>();
            Tags = new HashSet<int>();
        }

        public string Name { get; set; }
        public bool Enabled { get; set; }
        public SearchFilterAction Action { get; set; }
        public SearchFilterCriteriaResource Criteria { get; set; }
        public HashSet<int> IndexerIds { get; set; }
        public HashSet<int> Tags { get; set; }
    }

    public static class SearchFilterResourceMapper
    {
        public static SearchFilterResource ToResource(this SearchFilter model)
        {
            if (model == null)
            {
                return null;
            }

            var criteria = model.Criteria ?? new SearchFilterCriteria();

            return new SearchFilterResource
            {
                Id = model.Id,
                Name = model.Name,
                Enabled = model.Enabled,
                Action = model.Action,
                IndexerIds = model.IndexerIds ?? new HashSet<int>(),
                Tags = model.Tags ?? new HashSet<int>(),
                Criteria = new SearchFilterCriteriaResource
                {
                    Resolutions = criteria.Resolutions ?? new List<int>(),
                    ExcludedResolutions = criteria.ExcludedResolutions ?? new List<int>(),
                    Sources = criteria.Sources ?? new List<string>(),
                    ExcludedSources = criteria.ExcludedSources ?? new List<string>(),
                    VideoCodecs = criteria.VideoCodecs ?? new List<string>(),
                    ExcludedVideoCodecs = criteria.ExcludedVideoCodecs ?? new List<string>(),
                    AudioCodecs = criteria.AudioCodecs ?? new List<string>(),
                    ExcludedAudioCodecs = criteria.ExcludedAudioCodecs ?? new List<string>(),
                    AudioChannels = criteria.AudioChannels ?? new List<string>(),
                    HdrFormats = criteria.HdrFormats ?? new List<string>(),
                    Languages = criteria.Languages ?? new List<string>(),
                    LanguageIds = criteria.LanguageIds ?? new List<int>(),
                    Edition = criteria.Edition,
                    ReleaseGroup = criteria.ReleaseGroup,
                    ExcludedReleaseGroups = criteria.ExcludedReleaseGroups ?? new List<string>(),
                    MinSizeGb = criteria.MinSizeGb,
                    MaxSizeGb = criteria.MaxSizeGb,
                    MinSeeders = criteria.MinSeeders,
                    MaxAgeDays = criteria.MaxAgeDays,
                    Protocol = criteria.Protocol,
                    FreeleechOnly = criteria.FreeleechOnly,
                    RequiredTerms = criteria.RequiredTerms ?? new List<string>(),
                    RequireAllTerms = criteria.RequireAllTerms,
                    IgnoredTerms = criteria.IgnoredTerms ?? new List<string>()
                }
            };
        }

        public static List<SearchFilterResource> ToResource(this IEnumerable<SearchFilter> models)
        {
            return models.Select(ToResource).ToList();
        }

        public static SearchFilter ToModel(this SearchFilterResource resource)
        {
            if (resource == null)
            {
                return null;
            }

            var criteria = resource.Criteria ?? new SearchFilterCriteriaResource();

            return new SearchFilter
            {
                Id = resource.Id,
                Name = resource.Name,
                Enabled = resource.Enabled,
                Action = resource.Action,
                IndexerIds = resource.IndexerIds ?? new HashSet<int>(),
                Tags = resource.Tags ?? new HashSet<int>(),
                Criteria = new SearchFilterCriteria
                {
                    Resolutions = criteria.Resolutions ?? new List<int>(),
                    ExcludedResolutions = criteria.ExcludedResolutions ?? new List<int>(),
                    Sources = criteria.Sources ?? new List<string>(),
                    ExcludedSources = criteria.ExcludedSources ?? new List<string>(),
                    VideoCodecs = criteria.VideoCodecs ?? new List<string>(),
                    ExcludedVideoCodecs = criteria.ExcludedVideoCodecs ?? new List<string>(),
                    AudioCodecs = criteria.AudioCodecs ?? new List<string>(),
                    ExcludedAudioCodecs = criteria.ExcludedAudioCodecs ?? new List<string>(),
                    AudioChannels = criteria.AudioChannels ?? new List<string>(),
                    HdrFormats = criteria.HdrFormats ?? new List<string>(),
                    Languages = criteria.Languages ?? new List<string>(),
                    LanguageIds = criteria.LanguageIds ?? new List<int>(),
                    Edition = criteria.Edition,
                    ReleaseGroup = criteria.ReleaseGroup,
                    ExcludedReleaseGroups = criteria.ExcludedReleaseGroups ?? new List<string>(),
                    MinSizeGb = criteria.MinSizeGb,
                    MaxSizeGb = criteria.MaxSizeGb,
                    MinSeeders = criteria.MinSeeders,
                    MaxAgeDays = criteria.MaxAgeDays,
                    Protocol = criteria.Protocol,
                    FreeleechOnly = criteria.FreeleechOnly,
                    RequiredTerms = criteria.RequiredTerms ?? new List<string>(),
                    RequireAllTerms = criteria.RequireAllTerms,
                    IgnoredTerms = criteria.IgnoredTerms ?? new List<string>()
                }
            };
        }
    }
}
