using System;
using System.Collections.Generic;
using System.Linq;
using FluentValidation;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using NzbDrone.Common.Extensions;
using NzbDrone.Core.Indexers;
using NzbDrone.Core.Languages;
using NzbDrone.Core.Parser;
using NzbDrone.Core.Parser.Model;
using NzbDrone.Core.Profiles.Releases;
using NzbDrone.Core.SearchFilters;
using Radarr.Http;
using Radarr.Http.REST;
using Radarr.Http.REST.Attributes;

namespace Radarr.Api.V3.SearchFilters
{
    [V3ApiController]
    public class SearchFilterController : RestController<SearchFilterResource>
    {
        private const double BytesPerGb = 1024d * 1024d * 1024d;
        private readonly ISearchFilterService _searchFilterService;
        private readonly ISearchFilterEvaluator _searchFilterEvaluator;

        public SearchFilterController(ISearchFilterService searchFilterService, ISearchFilterEvaluator searchFilterEvaluator)
        {
            _searchFilterService = searchFilterService;
            _searchFilterEvaluator = searchFilterEvaluator;

            SharedValidator.RuleFor(c => c.Name).NotEmpty();
            SharedValidator.RuleFor(c => c.Name)
                .Must((v, c) => !_searchFilterService.All().Any(f => f.Name.EqualsIgnoreCase(c) && f.Id != v.Id))
                .WithMessage("Must be unique.");
            SharedValidator.RuleFor(c => c.Criteria).NotNull();
            SharedValidator.RuleFor(c => c.Criteria.MinSizeGb)
                .GreaterThanOrEqualTo(0)
                .When(c => c.Criteria?.MinSizeGb != null);
            SharedValidator.RuleFor(c => c.Criteria.MaxSizeGb)
                .GreaterThanOrEqualTo(0)
                .When(c => c.Criteria?.MaxSizeGb != null);
            SharedValidator.RuleFor(c => c.Criteria)
                .Must(c => !c.MinSizeGb.HasValue || !c.MaxSizeGb.HasValue || c.MinSizeGb.Value <= c.MaxSizeGb.Value)
                .When(c => c.Criteria != null)
                .WithMessage("Minimum size cannot exceed maximum size.");
            SharedValidator.RuleFor(c => c.Criteria.MinSeeders)
                .GreaterThanOrEqualTo(0)
                .When(c => c.Criteria?.MinSeeders != null);
            SharedValidator.RuleFor(c => c.Criteria.MaxAgeDays)
                .GreaterThanOrEqualTo(0)
                .When(c => c.Criteria?.MaxAgeDays != null);
            SharedValidator.RuleFor(c => c.Criteria.RequiredTerms)
                .Must(terms => terms == null || terms.All(IsValidTerm))
                .When(c => c.Criteria != null)
                .WithMessage("Contains an invalid regular expression or unsupported modifier.");
            SharedValidator.RuleFor(c => c.Criteria.IgnoredTerms)
                .Must(terms => terms == null || terms.All(IsValidTerm))
                .When(c => c.Criteria != null)
                .WithMessage("Contains an invalid regular expression or unsupported modifier.");
        }

        private static bool IsValidTerm(string term)
        {
            if (term.IsNullOrWhiteSpace())
            {
                return true;
            }

            try
            {
                PerlRegexFactory.TryCreateRegex(term, out _);
                return true;
            }
            catch (ArgumentException)
            {
                return false;
            }
        }

        protected override SearchFilterResource GetResourceById(int id)
        {
            return _searchFilterService.GetById(id).ToResource();
        }

        [HttpGet]
        [Produces("application/json")]
        public Ok<List<SearchFilterResource>> GetAll()
        {
            return TypedResults.Ok(_searchFilterService.All().ToResource());
        }

        [RestPostById]
        [Consumes("application/json")]
        public Results<Created<SearchFilterResource>, NotFound> Create([FromBody] SearchFilterResource resource)
        {
            var model = _searchFilterService.Insert(resource.ToModel());

            return Created(model.Id);
        }

        [RestPutById]
        [Consumes("application/json")]
        public Results<Accepted<SearchFilterResource>, NotFound> Update([FromBody] SearchFilterResource resource)
        {
            _searchFilterService.Update(resource.ToModel());

            return Accepted(resource.Id);
        }

        [RestDeleteById]
        public Ok DeleteResource(int id)
        {
            _searchFilterService.Delete(id);

            return TypedResults.Ok();
        }

        [HttpPost("test")]
        [Consumes("application/json")]
        [Produces("application/json")]
        public Results<Ok<SearchFilterTestResultResource>, BadRequest<string>> Test([FromBody] SearchFilterTestRequestResource request)
        {
            if (request?.Filter == null || request.ReleaseTitle.IsNullOrWhiteSpace())
            {
                return TypedResults.BadRequest("Release title and filter are required.");
            }

            var parsedMovieInfo = NzbDrone.Core.Parser.Parser.ParseMovieTitle(request.ReleaseTitle) ??
                new ParsedMovieInfo
                {
                    Quality = QualityParser.ParseQuality(request.ReleaseTitle),
                    Languages = LanguageParser.ParseLanguages(request.ReleaseTitle),
                    ReleaseGroup = ReleaseGroupParser.ParseReleaseGroup(request.ReleaseTitle)
                };

            var languages = parsedMovieInfo.Languages ?? LanguageParser.ParseLanguages(request.ReleaseTitle) ?? new List<Language>();
            var sizeBytes = (long)((request.SizeGb ?? 10d) * BytesPerGb);
            var publishDate = DateTime.UtcNow.AddDays(-(request.AgeDays ?? 1));

            var releaseInfo = request.Protocol == DownloadProtocol.Torrent
                ? (ReleaseInfo)new TorrentInfo
                {
                    Title = request.ReleaseTitle,
                    DownloadProtocol = DownloadProtocol.Torrent,
                    Size = sizeBytes,
                    PublishDate = publishDate,
                    Seeders = request.Seeders ?? 10,
                    IndexerFlags = request.Freeleech ? IndexerFlags.G_Freeleech : 0,
                    IndexerId = request.IndexerId
                }
                : new ReleaseInfo
                {
                    Title = request.ReleaseTitle,
                    DownloadProtocol = request.Protocol,
                    Size = sizeBytes,
                    PublishDate = publishDate,
                    IndexerFlags = request.Freeleech ? IndexerFlags.G_Freeleech : 0,
                    IndexerId = request.IndexerId
                };

            var remoteMovie = new RemoteMovie
            {
                Release = releaseInfo,
                ParsedMovieInfo = parsedMovieInfo,
                Languages = languages
            };

            var media = remoteMovie.MediaAttributes;
            var result = new SearchFilterTestResultResource
            {
                Resolution = parsedMovieInfo.Quality?.Quality?.Resolution ?? 0,
                Source = parsedMovieInfo.Quality?.Quality?.Source.ToString(),
                VideoCodec = media?.VideoCodec,
                AudioCodec = media?.AudioCodec,
                AudioChannels = media?.AudioChannels,
                HdrFormats = media?.HdrFormats ?? new List<string>(),
                Languages = languages.Select(l => l.Name).ToList(),
                Edition = parsedMovieInfo.Edition,
                ReleaseGroup = parsedMovieInfo.ReleaseGroup
            };

            var requiredTerms = request.Filter.Criteria?.RequiredTerms;
            var ignoredTerms = request.Filter.Criteria?.IgnoredTerms;
            var hasInvalidTerms = (requiredTerms != null && !requiredTerms.All(IsValidTerm)) ||
                                  (ignoredTerms != null && !ignoredTerms.All(IsValidTerm));

            if (hasInvalidTerms)
            {
                result.Matched = false;
                result.EffectiveAction = "invalid";
                result.Reason = "Contains an invalid regular expression or unsupported modifier.";

                return TypedResults.Ok(result);
            }

            var filterModel = request.Filter.ToModel();
            var evaluation = _searchFilterEvaluator.Evaluate(remoteMovie, filterModel);

            result.Matched = evaluation.IsMatch;
            result.Reason = evaluation.FailureReason;
            result.EffectiveAction = evaluation.IsMatch
                ? "accept"
                : (filterModel.Action == SearchFilterAction.Hide ? "hide" : "reject");

            return TypedResults.Ok(result);
        }

        [HttpPost("import")]
        [Consumes("application/json")]
        [Produces("application/json")]
        public Results<Ok<SearchFilterImportResultResource>, BadRequest<string>> Import([FromBody] SearchFilterImportRequestResource request)
        {
            if (request?.Filters == null || !request.Filters.Any())
            {
                return TypedResults.BadRequest("At least one search filter is required.");
            }

            var conflictMode = (request.ConflictResolution ?? "rename").Trim().ToLowerInvariant();
            if (conflictMode != "skip" && conflictMode != "overwrite")
            {
                conflictMode = "rename";
            }

            var existingByName = new Dictionary<string, SearchFilter>(StringComparer.OrdinalIgnoreCase);
            foreach (var existing in _searchFilterService.All())
            {
                if (existing.Name.IsNotNullOrWhiteSpace() && !existingByName.ContainsKey(existing.Name))
                {
                    existingByName[existing.Name] = existing;
                }
            }

            var result = new SearchFilterImportResultResource();

            foreach (var item in request.Filters)
            {
                var validationError = ValidateImportItem(item);
                if (validationError != null)
                {
                    var label = item?.Name.IsNotNullOrWhiteSpace() == true ? item.Name.Trim() : "(unnamed)";
                    result.Errors.Add($"{label}: {validationError}");
                    result.Skipped++;
                    continue;
                }

                var model = item.ToModel();
                model.Name = model.Name.Trim();

                if (existingByName.TryGetValue(model.Name, out var existing))
                {
                    if (conflictMode == "skip")
                    {
                        result.Skipped++;
                        continue;
                    }

                    if (conflictMode == "overwrite")
                    {
                        model.Id = existing.Id;
                        var updated = _searchFilterService.Update(model);
                        existingByName[updated.Name] = updated;
                        result.Updated++;
                        result.Filters.Add(updated.ToResource());
                        continue;
                    }

                    model.Name = BuildUniqueImportName(model.Name, existingByName);
                }

                model.Id = 0;
                var inserted = _searchFilterService.Insert(model);
                existingByName[inserted.Name] = inserted;
                result.Imported++;
                result.Filters.Add(inserted.ToResource());
            }

            return TypedResults.Ok(result);
        }

        private static string ValidateImportItem(SearchFilterResource item)
        {
            if (item == null || item.Name.IsNullOrWhiteSpace())
            {
                return "Filter name is required.";
            }

            if (item.Criteria == null)
            {
                return "Criteria is required.";
            }

            if (item.Criteria.MinSizeGb < 0 || item.Criteria.MaxSizeGb < 0 ||
                (item.Criteria.MinSizeGb.HasValue && item.Criteria.MaxSizeGb.HasValue &&
                 item.Criteria.MinSizeGb.Value > item.Criteria.MaxSizeGb.Value))
            {
                return "Invalid size range.";
            }

            if (item.Criteria.MinSeeders < 0 || item.Criteria.MaxAgeDays < 0)
            {
                return "MinSeeders and MaxAgeDays must be non-negative.";
            }

            var hasInvalidTerms = (item.Criteria.RequiredTerms != null && !item.Criteria.RequiredTerms.All(IsValidTerm)) ||
                                  (item.Criteria.IgnoredTerms != null && !item.Criteria.IgnoredTerms.All(IsValidTerm));

            return hasInvalidTerms
                ? "Contains an invalid regular expression or unsupported modifier."
                : null;
        }

        private static string BuildUniqueImportName(string baseName, Dictionary<string, SearchFilter> existingByName)
        {
            var candidate = $"{baseName} (Imported)";
            var counter = 2;

            while (existingByName.ContainsKey(candidate))
            {
                candidate = $"{baseName} (Imported {counter})";
                counter++;
            }

            return candidate;
        }
    }
}
