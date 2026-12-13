namespace NzbDrone.Core.SearchFilters
{
    public class SearchFilterEvaluationResult
    {
        public bool IsMatch { get; init; }
        public string FailureReason { get; init; }
        public SearchFilter Filter { get; init; }

        public static SearchFilterEvaluationResult Match(SearchFilter filter)
        {
            return new SearchFilterEvaluationResult
            {
                IsMatch = true,
                Filter = filter
            };
        }

        public static SearchFilterEvaluationResult Mismatch(SearchFilter filter, string failureReason)
        {
            return new SearchFilterEvaluationResult
            {
                IsMatch = false,
                Filter = filter,
                FailureReason = failureReason
            };
        }
    }
}
