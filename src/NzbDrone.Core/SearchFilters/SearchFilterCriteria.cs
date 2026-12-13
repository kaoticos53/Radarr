using System.Collections.Generic;
using NzbDrone.Core.Datastore;
using NzbDrone.Core.Indexers;

namespace NzbDrone.Core.SearchFilters
{
    public class SearchFilterCriteria : IEmbeddedDocument
    {
        public SearchFilterCriteria()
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
}
