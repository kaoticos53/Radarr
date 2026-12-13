using System.Collections.Generic;
using FluentAssertions;
using FluentValidation.Results;
using NUnit.Framework;
using NzbDrone.Core.SearchFilters;
using NzbDrone.Test.Common;
using Radarr.Api.V3.SearchFilters;

namespace NzbDrone.Api.Test.v3.SearchFilters
{
    [TestFixture]
    public class SearchFilterControllerFixture : TestBase<SearchFilterControllerFixture.TestableSearchFilterController>
    {
        public class TestableSearchFilterController : SearchFilterController
        {
            public TestableSearchFilterController(ISearchFilterService searchFilterService)
                : base(searchFilterService)
            {
            }

            public ValidationResult ValidateShared(SearchFilterResource resource)
            {
                return SharedValidator.Validate(resource);
            }
        }

        [SetUp]
        public void SetUp()
        {
            Mocker.GetMock<ISearchFilterService>()
                .Setup(s => s.All())
                .Returns(new List<SearchFilter>
                {
                    new SearchFilter { Id = 1, Name = "Existing Filter" }
                });
        }

        [Test]
        public void should_validate_valid_filter_with_regex_terms()
        {
            var resource = new SearchFilterResource
            {
                Id = 2,
                Name = "4K Quality",
                Enabled = true,
                Action = SearchFilterAction.Hide,
                Criteria = new SearchFilterCriteriaResource
                {
                    Resolutions = new List<int> { 2160 },
                    MinSizeGb = 5,
                    MaxSizeGb = 50,
                    MinSeeders = 3,
                    MaxAgeDays = 30,
                    RequiredTerms = new List<string> { "/x26[45]{1,2}/i", "HDR" },
                    IgnoredTerms = new List<string> { "/\\bCAM\\b/i" }
                }
            };

            var result = Subject.ValidateShared(resource);

            result.IsValid.Should().BeTrue();
        }

        [Test]
        public void should_fail_when_name_is_duplicate_or_size_range_invalid()
        {
            var resource = new SearchFilterResource
            {
                Id = 2,
                Name = "Existing Filter",
                Criteria = new SearchFilterCriteriaResource
                {
                    MinSizeGb = 40,
                    MaxSizeGb = 10
                }
            };

            var result = Subject.ValidateShared(resource);

            result.IsValid.Should().BeFalse();
            result.Errors.Should().Contain(e => e.ErrorMessage == "Must be unique.");
            result.Errors.Should().Contain(e => e.ErrorMessage == "Minimum size cannot exceed maximum size.");
        }

        [Test]
        public void should_fail_when_regex_syntax_or_modifier_is_invalid()
        {
            var invalidSyntax = new SearchFilterResource
            {
                Id = 2,
                Name = "Bad Regex",
                Criteria = new SearchFilterCriteriaResource
                {
                    RequiredTerms = new List<string> { "/[unclosed/i" }
                }
            };

            var invalidModifier = new SearchFilterResource
            {
                Id = 3,
                Name = "Bad Modifier",
                Criteria = new SearchFilterCriteriaResource
                {
                    IgnoredTerms = new List<string> { "/test/z" }
                }
            };

            Subject.ValidateShared(invalidSyntax).IsValid.Should().BeFalse();
            Subject.ValidateShared(invalidModifier).IsValid.Should().BeFalse();
        }
    }
}
