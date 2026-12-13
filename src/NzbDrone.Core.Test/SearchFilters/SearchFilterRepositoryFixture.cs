using System.Collections.Generic;
using FluentAssertions;
using NUnit.Framework;
using NzbDrone.Core.Indexers;
using NzbDrone.Core.Languages;
using NzbDrone.Core.SearchFilters;
using NzbDrone.Core.Test.Framework;

namespace NzbDrone.Core.Test.SearchFilters
{
    [TestFixture]
    public class SearchFilterRepositoryFixture : DbTest<SearchFilterRepository, SearchFilter>
    {
        [Test]
        public void should_crud_search_filter_with_full_criteria_and_scopes()
        {
            var filter = new SearchFilter
            {
                Name = "4K Spanish Strict",
                Enabled = true,
                Action = SearchFilterAction.Hide,
                IndexerIds = new HashSet<int> { 1, 3 },
                Tags = new HashSet<int> { 7 },
                Criteria = new SearchFilterCriteria
                {
                    Resolutions = new List<int> { 2160 },
                    ExcludedSources = new List<string> { "CAM", "TELESYNC" },
                    VideoCodecs = new List<string> { "HEVC" },
                    HdrFormats = new List<string> { "Dolby Vision", "HDR10" },
                    LanguageIds = new List<int> { Language.Spanish.Id },
                    MinSizeGb = 8.5,
                    MaxSizeGb = 60,
                    MinSeeders = 5,
                    MaxAgeDays = 30,
                    Protocol = DownloadProtocol.Torrent,
                    FreeleechOnly = true,
                    RequireAllTerms = true,
                    RequiredTerms = new List<string> { "/x26[45]{1,2}/i", "Atmos" },
                    IgnoredTerms = new List<string> { "Sample" }
                }
            };

            var inserted = Subject.Insert(filter);
            inserted.Id.Should().BeGreaterThan(0);

            var loaded = Subject.Get(inserted.Id);
            loaded.Name.Should().Be("4K Spanish Strict");
            loaded.Action.Should().Be(SearchFilterAction.Hide);
            loaded.IndexerIds.Should().BeEquivalentTo(new[] { 1, 3 });
            loaded.Tags.Should().BeEquivalentTo(new[] { 7 });
            loaded.Criteria.Resolutions.Should().BeEquivalentTo(new[] { 2160 });
            loaded.Criteria.ExcludedSources.Should().BeEquivalentTo(new[] { "CAM", "TELESYNC" });
            loaded.Criteria.LanguageIds.Should().BeEquivalentTo(new[] { Language.Spanish.Id });
            loaded.Criteria.RequireAllTerms.Should().BeTrue();
            loaded.Criteria.FreeleechOnly.Should().BeTrue();

            loaded.Action = SearchFilterAction.Reject;
            loaded.Enabled = false;
            Subject.Update(loaded);

            var updated = Subject.Get(inserted.Id);
            updated.Action.Should().Be(SearchFilterAction.Reject);
            updated.Enabled.Should().BeFalse();

            Subject.Delete(inserted.Id);
            Subject.All().Should().BeEmpty();
        }
    }
}
