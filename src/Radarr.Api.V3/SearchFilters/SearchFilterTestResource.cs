using System.Collections.Generic;
using NzbDrone.Core.Indexers;

namespace Radarr.Api.V3.SearchFilters
{
    public class SearchFilterTestRequestResource
    {
        public SearchFilterResource Filter { get; set; }
        public string ReleaseTitle { get; set; }
        public double? SizeGb { get; set; }
        public int? Seeders { get; set; }
        public int? AgeDays { get; set; }
        public DownloadProtocol Protocol { get; set; } = DownloadProtocol.Torrent;
        public bool Freeleech { get; set; }
        public int IndexerId { get; set; }
    }

    public class SearchFilterTestResultResource
    {
        public bool Matched { get; set; }
        public string EffectiveAction { get; set; }
        public string Reason { get; set; }
        public int Resolution { get; set; }
        public string Source { get; set; }
        public string VideoCodec { get; set; }
        public string AudioCodec { get; set; }
        public string AudioChannels { get; set; }
        public List<string> HdrFormats { get; set; } = new List<string>();
        public List<string> Languages { get; set; } = new List<string>();
        public string Edition { get; set; }
        public string ReleaseGroup { get; set; }
    }
}
