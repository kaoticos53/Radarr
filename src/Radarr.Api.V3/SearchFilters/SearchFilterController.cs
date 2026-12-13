using System;
using System.Collections.Generic;
using System.Linq;
using FluentValidation;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using NzbDrone.Common.Extensions;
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
        private readonly ISearchFilterService _searchFilterService;

        public SearchFilterController(ISearchFilterService searchFilterService)
        {
            _searchFilterService = searchFilterService;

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
    }
}
