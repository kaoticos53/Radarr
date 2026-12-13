using System.Collections.Generic;
using FluentAssertions;
using NUnit.Framework;
using NzbDrone.Core.CustomFormats;
using NzbDrone.Core.DecisionEngine;
using NzbDrone.Core.Indexers;
using NzbDrone.Core.Languages;
using NzbDrone.Core.Parser.Model;
using NzbDrone.Core.Qualities;
using Radarr.Api.V3.Indexers;

namespace NzbDrone.Api.Test.v3.Indexers
{
    [TestFixture]
    public class ReleaseResourceMapperFixture
    {
        [Test]
        public void should_map_structured_media_attributes_from_decision()
        {
            var decision = new DownloadDecision(
                new RemoteMovie
                {
                    Release = new TorrentInfo
                    {
                        Guid = "guid-1",
                        Title = "Blade.Runner.2049.2017.2160p.UHD.BluRay.REMUX.DoVi.HDR10.HEVC.TrueHD.7.1.Atmos-GRP",
                        IndexerId = 5,
                        Indexer = "TestIndexer",
                        DownloadProtocol = DownloadProtocol.Torrent,
                        Size = 50_000_000_000
                    },
                    ParsedMovieInfo = new ParsedMovieInfo
                    {
                        Quality = new QualityModel(Quality.Remux2160p),
                        Languages = new List<Language> { Language.English }
                    },
                    CustomFormats = new List<CustomFormat>(),
                    Languages = new List<Language> { Language.English }
                });

            var resource = decision.ToResource();

            resource.Resolution.Should().Be(2160);
            resource.Source.Should().Be(QualitySource.BLURAY.ToString());
            resource.VideoCodec.Should().Be("HEVC");
            resource.AudioCodec.Should().Be("TrueHD Atmos");
            resource.AudioChannels.Should().Be("7.1");
            resource.HdrFormats.Should().BeEquivalentTo(new[] { "Dolby Vision", "HDR10" });
        }
    }
}
