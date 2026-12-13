using System.Collections.Generic;
using FluentAssertions;
using Moq;
using NUnit.Framework;
using NzbDrone.Common.Cache;
using NzbDrone.Core.SearchFilters;
using NzbDrone.Core.Test.Framework;

namespace NzbDrone.Core.Test.SearchFilters
{
    [TestFixture]
    public class SearchFilterServiceFixture : CoreTest<SearchFilterService>
    {
        private List<SearchFilter> _filters;

        [SetUp]
        public void SetUp()
        {
            Mocker.SetConstant<ICacheManager>(new CacheManager());

            _filters = new List<SearchFilter>
            {
                new SearchFilter
                {
                    Id = 1,
                    Name = "4K Only",
                    Enabled = true,
                    Action = SearchFilterAction.Hide,
                    IndexerIds = new HashSet<int> { 5 },
                    Tags = new HashSet<int> { 10 }
                },
                new SearchFilter
                {
                    Id = 2,
                    Name = "Disabled Filter",
                    Enabled = false,
                    Action = SearchFilterAction.Reject
                }
            };

            Mocker.GetMock<ISearchFilterRepository>()
                .Setup(r => r.All())
                .Returns(() => _filters);
        }

        [Test]
        public void should_cache_filters_across_all_and_enabled_for_calls()
        {
            var allFirst = Subject.All();
            var enabledMatch = Subject.EnabledFor(new HashSet<int> { 10 }, 5);
            var enabledMismatch = Subject.EnabledFor(new HashSet<int> { 99 }, 5);
            var byId = Subject.GetById(1);

            allFirst.Should().HaveCount(2);
            enabledMatch.Should().ContainSingle(f => f.Id == 1);
            enabledMismatch.Should().BeEmpty();
            byId.Name.Should().Be("4K Only");

            Mocker.GetMock<ISearchFilterRepository>().Verify(r => r.All(), Times.Once);
        }

        [Test]
        public void should_invalidate_cache_on_insert_update_and_delete()
        {
            var inserted = new SearchFilter { Id = 3, Name = "Freeleech", Enabled = true };

            Mocker.GetMock<ISearchFilterRepository>()
                .Setup(r => r.Insert(It.IsAny<SearchFilter>()))
                .Returns(inserted);
            Mocker.GetMock<ISearchFilterRepository>()
                .Setup(r => r.Update(It.IsAny<SearchFilter>()))
                .Returns<SearchFilter>(f => f);

            Subject.All().Should().HaveCount(2);

            _filters.Add(inserted);
            Subject.Insert(inserted);
            Subject.All().Should().HaveCount(3);

            inserted.Name = "Updated Freeleech";
            Subject.Update(inserted);
            Subject.GetById(3).Name.Should().Be("Updated Freeleech");

            _filters.RemoveAll(f => f.Id == 3);
            Subject.Delete(3);
            Subject.All().Should().HaveCount(2);

            Mocker.GetMock<ISearchFilterRepository>().Verify(r => r.All(), Times.Exactly(4));
        }
    }
}
