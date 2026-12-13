using System.Collections.Generic;
using System.Threading.Tasks;
using FluentAssertions;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Moq;
using NUnit.Framework;
using NzbDrone.Common.Cache;
using NzbDrone.Core.DecisionEngine;
using NzbDrone.Core.History;
using NzbDrone.Core.Indexers;
using NzbDrone.Core.IndexerSearch;
using NzbDrone.Core.Parser.Model;
using NzbDrone.Core.Profiles.Qualities;
using NzbDrone.Core.Qualities;
using NzbDrone.Test.Common;
using Radarr.Api.V3.Indexers;

namespace NzbDrone.Api.Test.v3.Indexers
{
    [TestFixture]
    public class ReleaseControllerFixture : TestBase<ReleaseController>
    {
        private List<DownloadDecision> _decisions;

        [SetUp]
        public void SetUp()
        {
            Mocker.SetConstant<ICacheManager>(new CacheManager());
            Mocker.GetMock<IQualityProfileService>()
                .Setup(s => s.GetDefaultProfile(string.Empty))
                .Returns(new QualityProfile
                {
                    Items = new List<QualityProfileQualityItem>
                    {
                        new QualityProfileQualityItem { Quality = Quality.Bluray1080p, Allowed = true }
                    }
                });

            Mocker.GetMock<IHistoryService>()
                .Setup(s => s.FindByMovieId(It.IsAny<int>()))
                .Returns(new List<MovieHistory>());

            var visible = new DownloadDecision(
                new RemoteMovie
                {
                    Release = new TorrentInfo
                    {
                        Guid = "visible-1",
                        Title = "Movie.2024.1080p.BluRay.x264-GRP",
                        IndexerId = 1,
                        DownloadProtocol = DownloadProtocol.Torrent
                    },
                    ParsedMovieInfo = new ParsedMovieInfo
                    {
                        Quality = new QualityModel(Quality.Bluray1080p)
                    }
                });

            var hidden = new DownloadDecision(
                new RemoteMovie
                {
                    Release = new TorrentInfo
                    {
                        Guid = "hidden-1",
                        Title = "Movie.2024.720p.CAM-GRP",
                        IndexerId = 1,
                        DownloadProtocol = DownloadProtocol.Torrent
                    },
                    ParsedMovieInfo = new ParsedMovieInfo
                    {
                        Quality = new QualityModel(Quality.Bluray1080p)
                    }
                },
                new DownloadRejection(DownloadRejectionReason.SearchFilterHidden, "Hidden by filter"));

            _decisions = new List<DownloadDecision> { visible, hidden };

            Mocker.GetMock<ISearchForReleases>()
                .Setup(s => s.MovieSearch(1, true, true))
                .ReturnsAsync(_decisions);

            Mocker.GetMock<IFetchAndParseRss>()
                .Setup(s => s.Fetch())
                .ReturnsAsync(new List<ReleaseInfo>());

            Mocker.GetMock<IMakeDownloadDecision>()
                .Setup(s => s.GetRssDecision(It.IsAny<List<ReleaseInfo>>(), false))
                .Returns(_decisions);

            Mocker.GetMock<IPrioritizeDownloadDecision>()
                .Setup(s => s.PrioritizeDecisionsForMovies(It.IsAny<List<DownloadDecision>>()))
                .Returns<List<DownloadDecision>>(d => d);

            Subject.ControllerContext = new ControllerContext
            {
                HttpContext = new DefaultHttpContext()
            };
        }

        [Test]
        public async Task should_exclude_hidden_releases_by_default_and_include_when_requested_for_movie_search()
        {
            var defaultResult = await Subject.GetReleases(1, null, false);
            var defaultOk = defaultResult.Result.Should().BeOfType<Ok<List<ReleaseResource>>>().Subject;
            defaultOk.Value.Should().ContainSingle(r => r.Guid == "visible-1");
            Subject.Response.Headers[ReleaseController.HiddenReleaseCountHeader].ToString().Should().Be("1");

            var includedResult = await Subject.GetReleases(1, null, true);
            var includedOk = includedResult.Result.Should().BeOfType<Ok<List<ReleaseResource>>>().Subject;
            includedOk.Value.Should().HaveCount(2);
            Subject.Response.Headers[ReleaseController.HiddenReleaseCountHeader].ToString().Should().Be("0");
        }

        [Test]
        public async Task should_exclude_hidden_releases_by_default_and_include_when_requested_for_rss()
        {
            var defaultResult = await Subject.GetReleases(null, null, false);
            var defaultOk = defaultResult.Result.Should().BeOfType<Ok<List<ReleaseResource>>>().Subject;
            defaultOk.Value.Should().ContainSingle(r => r.Guid == "visible-1");
            Subject.Response.Headers[ReleaseController.HiddenReleaseCountHeader].ToString().Should().Be("1");

            var includedResult = await Subject.GetReleases(null, null, true);
            var includedOk = includedResult.Result.Should().BeOfType<Ok<List<ReleaseResource>>>().Subject;
            includedOk.Value.Should().HaveCount(2);
            Subject.Response.Headers[ReleaseController.HiddenReleaseCountHeader].ToString().Should().Be("0");
        }
    }
}
