using System.Linq;
using NLog;
using NzbDrone.Core.Parser.Model;
using NzbDrone.Core.SearchFilters;

namespace NzbDrone.Core.DecisionEngine.Specifications
{
    public class SearchFilterSpecification : IDownloadDecisionEngineSpecification
    {
        private readonly ISearchFilterService _searchFilterService;
        private readonly ISearchFilterEvaluator _searchFilterEvaluator;
        private readonly Logger _logger;

        public SearchFilterSpecification(ISearchFilterService searchFilterService,
                                         ISearchFilterEvaluator searchFilterEvaluator,
                                         Logger logger)
        {
            _searchFilterService = searchFilterService;
            _searchFilterEvaluator = searchFilterEvaluator;
            _logger = logger;
        }

        public SpecificationPriority Priority => SpecificationPriority.Default;
        public RejectionType Type => RejectionType.Permanent;

        public virtual DownloadSpecDecision IsSatisfiedBy(RemoteMovie subject, ReleaseDecisionInformation information)
        {
            if (subject?.Release == null)
            {
                return DownloadSpecDecision.Accept();
            }

            var filters = _searchFilterService.EnabledFor(subject.Movie?.Tags, subject.Release.IndexerId);

            if (!filters.Any())
            {
                return DownloadSpecDecision.Accept();
            }

            SearchFilterEvaluationResult firstReject = null;

            foreach (var filter in filters)
            {
                var result = _searchFilterEvaluator.Evaluate(subject, filter);

                if (!result.IsMatch)
                {
                    if (filter.Action == SearchFilterAction.Hide)
                    {
                        _logger.Debug("[{0}] hidden by Search Filter '{1}': {2}", subject.Release.Title, filter.Name, result.FailureReason);
                        return DownloadSpecDecision.Reject(DownloadRejectionReason.SearchFilterHidden, "Hidden by Search Filter '{0}': {1}", filter.Name, result.FailureReason);
                    }

                    firstReject ??= result;
                }
            }

            if (firstReject != null)
            {
                _logger.Debug("[{0}] rejected by Search Filter '{1}': {2}", subject.Release.Title, firstReject.Filter.Name, firstReject.FailureReason);
                return DownloadSpecDecision.Reject(DownloadRejectionReason.SearchFilter, "Rejected by Search Filter '{0}': {1}", firstReject.Filter.Name, firstReject.FailureReason);
            }

            return DownloadSpecDecision.Accept();
        }
    }
}
