using System;
using System.Collections.Generic;
using FluentAssertions;
using NUnit.Framework;
using NzbDrone.Core.Indexers;
using NzbDrone.Core.Languages;
using NzbDrone.Core.Parser.Model;
using NzbDrone.Core.Profiles.Releases;
using NzbDrone.Core.Qualities;
using NzbDrone.Core.SearchFilters;
using NzbDrone.Core.Test.Framework;

namespace NzbDrone.Core.Test.SearchFilters
{
    [TestFixture]
    public class SearchFilterEvaluatorFixture : CoreTest<SearchFilterEvaluator>
    {
        private RemoteMovie _remoteMovie;

        [SetUp]
        public void SetUp()
        {
            Mocker.SetConstant<ITermMatcherService>(Mocker.Resolve<TermMatcherService>());

            _remoteMovie = new RemoteMovie
            {
                Release = new TorrentInfo
                {
                    Title = "Dune.Part.Two.2024.IMAX.2160p.UHD.BluRay.REMUX.DV.HDR10+.HEVC.TrueHD.7.1.Atmos-FraMeSToR",
                    DownloadProtocol = DownloadProtocol.Torrent,
                    Size = 50L * 1024L * 1024L * 1024L,
                    PublishDate = DateTime.UtcNow.AddDays(-3),
                    Seeders = 25,
                    IndexerFlags = IndexerFlags.G_Freeleech
                },
                ParsedMovieInfo = new ParsedMovieInfo
                {
                    Quality = new QualityModel(Quality.Remux2160p),
                    Edition = "IMAX",
                    ReleaseGroup = "FraMeSToR",
                    Languages = new List<Language> { Language.English, Language.Spanish }
                },
                Languages = new List<Language> { Language.English, Language.Spanish }
            };
        }

        [Test]
        public void should_match_when_all_criteria_are_satisfied()
        {
            var filter = new SearchFilter
            {
                Name = "4K HDR Quality",
                Criteria = new SearchFilterCriteria
                {
                    Resolutions = new List<int> { 2160 },
                    Sources = new List<string> { "BLURAY" },
                    VideoCodecs = new List<string> { "HEVC" },
                    AudioCodecs = new List<string> { "TrueHD Atmos" },
                    AudioChannels = new List<string> { "7.1" },
                    HdrFormats = new List<string> { "Dolby Vision" },
                    Languages = new List<string> { "Spanish" },
                    Edition = "IMAX",
                    ReleaseGroup = "FraMeSToR",
                    MinSizeGb = 20,
                    MaxSizeGb = 80,
                    MinSeeders = 10,
                    MaxAgeDays = 10,
                    Protocol = DownloadProtocol.Torrent,
                    FreeleechOnly = true,
                    RequiredTerms = new List<string> { "/FraMeSToR/i" },
                    IgnoredTerms = new List<string> { "CAM", "TS" }
                }
            };

            var result = Subject.Evaluate(_remoteMovie, filter);

            result.IsMatch.Should().BeTrue();
        }

        [Test]
        public void should_mismatch_when_resolution_does_not_match()
        {
            var filter = new SearchFilter
            {
                Name = "1080p Only",
                Criteria = new SearchFilterCriteria
                {
                    Resolutions = new List<int> { 1080 }
                }
            };

            var result = Subject.Evaluate(_remoteMovie, filter);

            result.IsMatch.Should().BeFalse();
            result.FailureReason.Should().Contain("2160p");
        }

        [Test]
        public void should_mismatch_when_hdr_or_codec_missing()
        {
            _remoteMovie.Release.Title = "Movie.2024.1080p.WEB-DL.H.264.AAC2.0-GRP";
            _remoteMovie.ParsedMovieInfo.Quality = new QualityModel(Quality.WEBDL1080p);

            var filter = new SearchFilter
            {
                Name = "HEVC + HDR",
                Criteria = new SearchFilterCriteria
                {
                    VideoCodecs = new List<string> { "HEVC" },
                    HdrFormats = new List<string> { "HDR10" }
                }
            };

            var result = Subject.Evaluate(_remoteMovie, filter);

            result.IsMatch.Should().BeFalse();
        }

        [Test]
        public void should_mismatch_when_ignored_regex_matches()
        {
            var filter = new SearchFilter
            {
                Name = "No Remux",
                Criteria = new SearchFilterCriteria
                {
                    IgnoredTerms = new List<string> { "/\\bREMUX\\b/i" }
                }
            };

            var result = Subject.Evaluate(_remoteMovie, filter);

            result.IsMatch.Should().BeFalse();
            result.FailureReason.Should().Contain("ignored");
        }

        [Test]
        public void should_mismatch_when_seeders_below_minimum_on_torrent()
        {
            ((TorrentInfo)_remoteMovie.Release).Seeders = 2;

            var filter = new SearchFilter
            {
                Name = "Well Seeded",
                Criteria = new SearchFilterCriteria
                {
                    MinSeeders = 10
                }
            };

            var result = Subject.Evaluate(_remoteMovie, filter);

            result.IsMatch.Should().BeFalse();
            result.FailureReason.Should().Contain("Seeders");
        }

        [Test]
        public void should_mismatch_when_freeleech_required_and_missing()
        {
            ((TorrentInfo)_remoteMovie.Release).IndexerFlags = 0;

            var filter = new SearchFilter
            {
                Name = "Freeleech",
                Criteria = new SearchFilterCriteria
                {
                    FreeleechOnly = true
                }
            };

            var result = Subject.Evaluate(_remoteMovie, filter);

            result.IsMatch.Should().BeFalse();
            result.FailureReason.Should().Contain("Freeleech");
        }

        [Test]
        public void should_reject_partial_freeleech_when_freeleech_only_is_enabled()
        {
            ((TorrentInfo)_remoteMovie.Release).IndexerFlags = IndexerFlags.G_Halfleech | IndexerFlags.G_Freeleech25;

            var filter = new SearchFilter
            {
                Name = "Strict Freeleech",
                Criteria = new SearchFilterCriteria
                {
                    FreeleechOnly = true
                }
            };

            var result = Subject.Evaluate(_remoteMovie, filter);

            result.IsMatch.Should().BeFalse();
            result.FailureReason.Should().Contain("Freeleech");
        }

        [Test]
        public void should_match_sdr_only_when_release_has_no_hdr_formats()
        {
            var sdrFilter = new SearchFilter
            {
                Name = "SDR Only",
                Criteria = new SearchFilterCriteria
                {
                    HdrFormats = new List<string> { "SDR" }
                }
            };

            Subject.Evaluate(_remoteMovie, sdrFilter).IsMatch.Should().BeFalse();

            _remoteMovie.Release.Title = "Dune.Part.Two.2024.1080p.BluRay.x264.DTS-GRP";

            Subject.Evaluate(_remoteMovie, sdrFilter).IsMatch.Should().BeTrue();
            _remoteMovie.MediaAttributes.HdrFormats.Should().BeEmpty();
        }

        [Test]
        public void should_match_regex_containing_comma_quantifier()
        {
            _remoteMovie.Release.Title = "Movie.2024.1080p.WEB-DL.x265-GRP";

            var filter = new SearchFilter
            {
                Name = "Regex With Comma",
                Criteria = new SearchFilterCriteria
                {
                    RequiredTerms = new List<string> { "/x26[45]{1,2}/i" }
                }
            };

            var result = Subject.Evaluate(_remoteMovie, filter);

            result.IsMatch.Should().BeTrue();
        }

        [Test]
        public void should_enforce_all_required_terms_when_require_all_terms_is_enabled()
        {
            var filter = new SearchFilter
            {
                Name = "All Terms",
                Criteria = new SearchFilterCriteria
                {
                    RequiredTerms = new List<string> { "REMUX", "HDR10+", "MissingKeyword" },
                    RequireAllTerms = true
                }
            };

            var mismatch = Subject.Evaluate(_remoteMovie, filter);
            mismatch.IsMatch.Should().BeFalse();
            mismatch.FailureReason.Should().Contain("MissingKeyword");

            filter.Criteria.RequiredTerms = new List<string> { "REMUX", "HDR10+" };
            Subject.Evaluate(_remoteMovie, filter).IsMatch.Should().BeTrue();
        }

        [Test]
        public void should_reject_when_excluded_resolution_source_codec_or_group_matches()
        {
            var excludedSource = new SearchFilter
            {
                Name = "No BluRay",
                Criteria = new SearchFilterCriteria
                {
                    ExcludedSources = new List<string> { "BLURAY" }
                }
            };

            var excludedCodec = new SearchFilter
            {
                Name = "No HEVC",
                Criteria = new SearchFilterCriteria
                {
                    ExcludedVideoCodecs = new List<string> { "HEVC" }
                }
            };

            var excludedAudio = new SearchFilter
            {
                Name = "No TrueHD Atmos",
                Criteria = new SearchFilterCriteria
                {
                    ExcludedAudioCodecs = new List<string> { "TrueHD Atmos" }
                }
            };

            var excludedGroup = new SearchFilter
            {
                Name = "No FraMeSToR",
                Criteria = new SearchFilterCriteria
                {
                    ExcludedReleaseGroups = new List<string> { "FraMeSToR" }
                }
            };

            var excludedResolution = new SearchFilter
            {
                Name = "No 2160p",
                Criteria = new SearchFilterCriteria
                {
                    ExcludedResolutions = new List<int> { 2160 }
                }
            };

            Subject.Evaluate(_remoteMovie, excludedSource).IsMatch.Should().BeFalse();
            Subject.Evaluate(_remoteMovie, excludedCodec).IsMatch.Should().BeFalse();
            Subject.Evaluate(_remoteMovie, excludedAudio).IsMatch.Should().BeFalse();
            Subject.Evaluate(_remoteMovie, excludedGroup).IsMatch.Should().BeFalse();
            Subject.Evaluate(_remoteMovie, excludedResolution).IsMatch.Should().BeFalse();
        }

        [Test]
        public void should_match_language_by_language_id_when_languages_list_is_empty()
        {
            var filter = new SearchFilter
            {
                Name = "Spanish By Id",
                Criteria = new SearchFilterCriteria
                {
                    LanguageIds = new List<int> { Language.Spanish.Id }
                }
            };

            Subject.Evaluate(_remoteMovie, filter).IsMatch.Should().BeTrue();

            filter.Criteria.LanguageIds = new List<int> { Language.French.Id };
            Subject.Evaluate(_remoteMovie, filter).IsMatch.Should().BeFalse();
        }
    }
}
