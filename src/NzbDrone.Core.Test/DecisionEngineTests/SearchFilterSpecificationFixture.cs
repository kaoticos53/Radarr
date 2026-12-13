using System.Collections.Generic;
using FluentAssertions;
using Moq;
using NUnit.Framework;
using NzbDrone.Core.DecisionEngine;
using NzbDrone.Core.DecisionEngine.Specifications;
using NzbDrone.Core.Indexers;
using NzbDrone.Core.Movies;
using NzbDrone.Core.Parser.Model;
using NzbDrone.Core.Profiles.Releases;
using NzbDrone.Core.Qualities;
using NzbDrone.Core.SearchFilters;
using NzbDrone.Core.Test.Framework;

namespace NzbDrone.Core.Test.DecisionEngineTests
{
    [TestFixture]
    public class SearchFilterSpecificationFixture : CoreTest<SearchFilterSpecification>
    {
        private RemoteMovie _remoteMovie;

        [SetUp]
        public void SetUp()
        {
            Mocker.SetConstant<ITermMatcherService>(Mocker.Resolve<TermMatcherService>());
            Mocker.SetConstant<ISearchFilterEvaluator>(Mocker.Resolve<SearchFilterEvaluator>());

            _remoteMovie = new RemoteMovie
            {
                Movie = new Movie
                {
                    Tags = new HashSet<int> { 1 }
                },
                Release = new TorrentInfo
                {
                    Title = "Movie.2024.1080p.WEB-DL.H.264.AAC2.0-GRP",
                    IndexerId = 5,
                    DownloadProtocol = DownloadProtocol.Torrent,
                    Seeders = 2
                },
                ParsedMovieInfo = new ParsedMovieInfo
                {
                    Quality = new QualityModel(Quality.WEBDL1080p)
                }
            };
        }

        [Test]
        public void should_accept_when_no_filters_apply()
        {
            Mocker.GetMock<ISearchFilterService>()
                .Setup(s => s.EnabledFor(It.IsAny<HashSet<int>>(), It.IsAny<int>()))
                .Returns(new List<SearchFilter>());

            var decision = Subject.IsSatisfiedBy(_remoteMovie, new ReleaseDecisionInformation(false, null));

            decision.Accepted.Should().BeTrue();
        }

        [Test]
        public void should_reject_with_search_filter_hidden_when_hide_filter_fails()
        {
            Mocker.GetMock<ISearchFilterService>()
                .Setup(s => s.EnabledFor(_remoteMovie.Movie.Tags, 5))
                .Returns(new List<SearchFilter>
                {
                    new SearchFilter
                    {
                        Name = "4K Only",
                        Enabled = true,
                        Action = SearchFilterAction.Hide,
                        Criteria = new SearchFilterCriteria
                        {
                            Resolutions = new List<int> { 2160 }
                        }
                    }
                });

            var decision = Subject.IsSatisfiedBy(_remoteMovie, new ReleaseDecisionInformation(false, null));

            decision.Accepted.Should().BeFalse();
            decision.Reason.Should().Be(DownloadRejectionReason.SearchFilterHidden);
        }

        [Test]
        public void should_reject_with_search_filter_when_reject_filter_fails()
        {
            Mocker.GetMock<ISearchFilterService>()
                .Setup(s => s.EnabledFor(_remoteMovie.Movie.Tags, 5))
                .Returns(new List<SearchFilter>
                {
                    new SearchFilter
                    {
                        Name = "Min 10 Seeders",
                        Enabled = true,
                        Action = SearchFilterAction.Reject,
                        Criteria = new SearchFilterCriteria
                        {
                            MinSeeders = 10
                        }
                    }
                });

            var decision = Subject.IsSatisfiedBy(_remoteMovie, new ReleaseDecisionInformation(false, null));

            decision.Accepted.Should().BeFalse();
            decision.Reason.Should().Be(DownloadRejectionReason.SearchFilter);
        }

        [Test]
        public void should_prefer_hide_reason_when_both_reject_and_hide_filters_fail()
        {
            Mocker.GetMock<ISearchFilterService>()
                .Setup(s => s.EnabledFor(_remoteMovie.Movie.Tags, 5))
                .Returns(new List<SearchFilter>
                {
                    new SearchFilter
                    {
                        Name = "Reject Low Seeders",
                        Enabled = true,
                        Action = SearchFilterAction.Reject,
                        Criteria = new SearchFilterCriteria
                        {
                            MinSeeders = 10
                        }
                    },
                    new SearchFilter
                    {
                        Name = "Hide Non-4K",
                        Enabled = true,
                        Action = SearchFilterAction.Hide,
                        Criteria = new SearchFilterCriteria
                        {
                            Resolutions = new List<int> { 2160 }
                        }
                    }
                });

            var decision = Subject.IsSatisfiedBy(_remoteMovie, new ReleaseDecisionInformation(false, null));

            decision.Accepted.Should().BeFalse();
            decision.Reason.Should().Be(DownloadRejectionReason.SearchFilterHidden);
        }
    }
}
