using System.Collections.Generic;
using FluentAssertions;
using FluentValidation.Results;
using Microsoft.AspNetCore.Http.HttpResults;
using Moq;
using NUnit.Framework;
using NzbDrone.Common.Cache;
using NzbDrone.Core.Indexers;
using NzbDrone.Core.Profiles.Releases;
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
            public TestableSearchFilterController(ISearchFilterService searchFilterService, ISearchFilterEvaluator searchFilterEvaluator)
                : base(searchFilterService, searchFilterEvaluator)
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
            Mocker.SetConstant<ISearchFilterEvaluator>(
                new SearchFilterEvaluator(new TermMatcherService(new CacheManager())));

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

        [Test]
        public void should_test_matching_filter_and_return_parsed_attributes()
        {
            var request = new SearchFilterTestRequestResource
            {
                ReleaseTitle = "Dune.Part.Two.2024.2160p.UHD.BluRay.REMUX.DoVi.HEVC.TrueHD.7.1.Atmos-FraMeSToR",
                SizeGb = 45,
                Seeders = 20,
                AgeDays = 2,
                Protocol = DownloadProtocol.Torrent,
                Freeleech = true,
                Filter = new SearchFilterResource
                {
                    Name = "4K DoVi",
                    Enabled = true,
                    Action = SearchFilterAction.Hide,
                    Criteria = new SearchFilterCriteriaResource
                    {
                        Resolutions = new List<int> { 2160 },
                        VideoCodecs = new List<string> { "HEVC" },
                        HdrFormats = new List<string> { "Dolby Vision" },
                        FreeleechOnly = true
                    }
                }
            };

            var response = Subject.Test(request);
            var ok = response.Result.Should().BeOfType<Ok<SearchFilterTestResultResource>>().Subject;

            ok.Value.Matched.Should().BeTrue();
            ok.Value.EffectiveAction.Should().Be("accept");
            ok.Value.Resolution.Should().Be(2160);
            ok.Value.VideoCodec.Should().Be("HEVC");
            ok.Value.AudioChannels.Should().Be("7.1");
            ok.Value.HdrFormats.Should().Contain("Dolby Vision");
        }

        [Test]
        public void should_test_non_matching_and_invalid_regex_in_test_endpoint()
        {
            var mismatchRequest = new SearchFilterTestRequestResource
            {
                ReleaseTitle = "Movie.2024.1080p.WEB-DL.H.264-GRP",
                SizeGb = 5,
                Seeders = 1,
                Protocol = DownloadProtocol.Torrent,
                Filter = new SearchFilterResource
                {
                    Name = "4K Only",
                    Enabled = true,
                    Action = SearchFilterAction.Hide,
                    Criteria = new SearchFilterCriteriaResource
                    {
                        Resolutions = new List<int> { 2160 }
                    }
                }
            };

            var mismatchOk = Subject.Test(mismatchRequest).Result.Should().BeOfType<Ok<SearchFilterTestResultResource>>().Subject;
            mismatchOk.Value.Matched.Should().BeFalse();
            mismatchOk.Value.EffectiveAction.Should().Be("hide");
            mismatchOk.Value.Reason.Should().Contain("1080p");

            mismatchRequest.Filter.Criteria.RequiredTerms = new List<string> { "/[broken/i" };
            var invalidOk = Subject.Test(mismatchRequest).Result.Should().BeOfType<Ok<SearchFilterTestResultResource>>().Subject;
            invalidOk.Value.Matched.Should().BeFalse();
            invalidOk.Value.EffectiveAction.Should().Be("invalid");
        }

        [Test]
        public void should_import_filters_handling_rename_skip_overwrite_and_invalid_items()
        {
            Mocker.GetMock<ISearchFilterService>()
                .Setup(s => s.Insert(It.IsAny<SearchFilter>()))
                .Returns<SearchFilter>(f =>
                {
                    f.Id = 10;
                    return f;
                });

            Mocker.GetMock<ISearchFilterService>()
                .Setup(s => s.Update(It.IsAny<SearchFilter>()))
                .Returns<SearchFilter>(f => f);

            var renameResult = Subject.Import(new SearchFilterImportRequestResource
            {
                ConflictResolution = "rename",
                Filters = new List<SearchFilterResource>
                {
                    new SearchFilterResource
                    {
                        Name = "Existing Filter",
                        Enabled = true,
                        Action = SearchFilterAction.Hide,
                        Criteria = new SearchFilterCriteriaResource()
                    },
                    new SearchFilterResource
                    {
                        Name = "Bad Regex Filter",
                        Criteria = new SearchFilterCriteriaResource
                        {
                            RequiredTerms = new List<string> { "/[invalid/i" }
                        }
                    }
                }
            }).Result.Should().BeOfType<Ok<SearchFilterImportResultResource>>().Subject.Value;

            renameResult.Imported.Should().Be(1);
            renameResult.Skipped.Should().Be(1);
            renameResult.Errors.Should().ContainSingle(e => e.Contains("Bad Regex Filter"));
            renameResult.Filters.Should().ContainSingle(f => f.Name == "Existing Filter (Imported)");

            var skipResult = Subject.Import(new SearchFilterImportRequestResource
            {
                ConflictResolution = "skip",
                Filters = new List<SearchFilterResource>
                {
                    new SearchFilterResource
                    {
                        Name = "Existing Filter",
                        Criteria = new SearchFilterCriteriaResource()
                    },
                    new SearchFilterResource
                    {
                        Name = "Brand New",
                        Criteria = new SearchFilterCriteriaResource()
                    }
                }
            }).Result.Should().BeOfType<Ok<SearchFilterImportResultResource>>().Subject.Value;

            skipResult.Skipped.Should().Be(1);
            skipResult.Imported.Should().Be(1);
            skipResult.Filters.Should().ContainSingle(f => f.Name == "Brand New");

            var overwriteResult = Subject.Import(new SearchFilterImportRequestResource
            {
                ConflictResolution = "overwrite",
                Filters = new List<SearchFilterResource>
                {
                    new SearchFilterResource
                    {
                        Name = "Existing Filter",
                        Enabled = false,
                        Action = SearchFilterAction.Reject,
                        Criteria = new SearchFilterCriteriaResource
                        {
                            RequireAllTerms = true
                        }
                    }
                }
            }).Result.Should().BeOfType<Ok<SearchFilterImportResultResource>>().Subject.Value;

            overwriteResult.Updated.Should().Be(1);
            overwriteResult.Filters.Should().ContainSingle(f => f.Id == 1 && f.Action == SearchFilterAction.Reject && f.Criteria.RequireAllTerms);
        }
    }
}
