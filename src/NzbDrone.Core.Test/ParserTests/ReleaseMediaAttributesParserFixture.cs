using FluentAssertions;
using NUnit.Framework;
using NzbDrone.Core.Parser;
using NzbDrone.Core.Test.Framework;

namespace NzbDrone.Core.Test.ParserTests
{
    [TestFixture]
    public class ReleaseMediaAttributesParserFixture : CoreTest
    {
        [TestCase("Dune.Part.Two.2024.2160p.UHD.BluRay.REMUX.DV.HDR10+.HEVC.TrueHD.7.1.Atmos-FraMeSToR", "HEVC", "TrueHD Atmos", "7.1", new[] { "Dolby Vision", "HDR10+" })]
        [TestCase("Movie.2024.1080p.WEB-DL.DDP5.1.Atmos.H.264-NTb", "H.264", "DDP Atmos", "5.1", new string[0])]
        [TestCase("Movie.2024.2160p.WEB-DL.AV1.Opus.5.1.HLG-GRP", "AV1", "Opus", "5.1", new[] { "HLG" })]
        [TestCase("Movie.2024.1080p.BluRay.DTS-HD.MA.7.1.x265.HDR10-GRP", "HEVC", "DTS-HD MA", "7.1", new[] { "HDR10" })]
        [TestCase("Movie.2005.DVDRip.XviD.AC3.5.1-GRP", "XviD", "DD", "5.1", new string[0])]
        [TestCase("Movie.2023.720p.HDTV.x264.AAC2.0-GRP", "H.264", "AAC", "2.0", new string[0])]
        [TestCase("Movie.2022.2160p.WEB-DL.HDR.DDP.5.1.x265-GRP", "HEVC", "DDP", "5.1", new[] { "HDR" })]
        public void should_parse_release_media_attributes(
            string title,
            string expectedVideoCodec,
            string expectedAudioCodec,
            string expectedAudioChannels,
            string[] expectedHdrFormats)
        {
            var result = ReleaseMediaAttributesParser.Parse(title);

            result.VideoCodec.Should().Be(expectedVideoCodec);
            result.AudioCodec.Should().Be(expectedAudioCodec);
            result.AudioChannels.Should().Be(expectedAudioChannels);
            result.HdrFormats.Should().BeEquivalentTo(expectedHdrFormats);
        }

        [TestCase(null)]
        [TestCase("")]
        [TestCase("   ")]
        public void should_return_empty_attributes_when_title_is_null_or_whitespace(string title)
        {
            var result = ReleaseMediaAttributesParser.Parse(title);

            result.VideoCodec.Should().BeNull();
            result.AudioCodec.Should().BeNull();
            result.AudioChannels.Should().BeNull();
            result.HdrFormats.Should().BeEmpty();
        }
    }
}
