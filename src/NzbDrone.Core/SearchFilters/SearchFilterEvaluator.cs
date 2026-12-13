using System;
using System.Collections.Generic;
using System.Linq;
using NzbDrone.Common.Extensions;
using NzbDrone.Core.Parser;
using NzbDrone.Core.Parser.Model;
using NzbDrone.Core.Profiles.Releases;

namespace NzbDrone.Core.SearchFilters
{
    public interface ISearchFilterEvaluator
    {
        SearchFilterEvaluationResult Evaluate(RemoteMovie subject, SearchFilter filter);
    }

    public class SearchFilterEvaluator : ISearchFilterEvaluator
    {
        private const double BytesPerGb = 1024d * 1024d * 1024d;
        private readonly ITermMatcherService _termMatcherService;

        public SearchFilterEvaluator(ITermMatcherService termMatcherService)
        {
            _termMatcherService = termMatcherService;
        }

        public SearchFilterEvaluationResult Evaluate(RemoteMovie subject, SearchFilter filter)
        {
            if (subject?.Release == null || filter?.Criteria == null)
            {
                return SearchFilterEvaluationResult.Match(filter);
            }

            var criteria = filter.Criteria;
            var release = subject.Release;
            var title = release.Title ?? string.Empty;
            var quality = subject.ParsedMovieInfo?.Quality?.Quality;
            var media = subject.MediaAttributes ?? ReleaseMediaAttributesParser.Parse(title);

            if (criteria.Protocol.HasValue && release.DownloadProtocol != criteria.Protocol.Value)
            {
                return SearchFilterEvaluationResult.Mismatch(filter, $"Protocol {release.DownloadProtocol} does not match {criteria.Protocol.Value}");
            }

            if (criteria.FreeleechOnly)
            {
                var isFreeleech = release is TorrentInfo torrentInfo &&
                                  (torrentInfo.IndexerFlags & IndexerFlags.G_Freeleech) != 0;

                if (!isFreeleech)
                {
                    return SearchFilterEvaluationResult.Mismatch(filter, "Release is not Freeleech");
                }
            }

            if (criteria.Resolutions is { Count: > 0 })
            {
                var resolution = quality?.Resolution ?? 0;

                if (!criteria.Resolutions.Contains(resolution))
                {
                    return SearchFilterEvaluationResult.Mismatch(filter, $"Resolution {resolution}p is not allowed");
                }
            }

            if (criteria.ExcludedResolutions is { Count: > 0 })
            {
                var resolution = quality?.Resolution ?? 0;

                if (resolution > 0 && criteria.ExcludedResolutions.Contains(resolution))
                {
                    return SearchFilterEvaluationResult.Mismatch(filter, $"Resolution {resolution}p is excluded");
                }
            }

            if (criteria.Sources is { Count: > 0 })
            {
                var source = quality?.Source.ToString() ?? string.Empty;

                if (!criteria.Sources.Any(s => string.Equals(s, source, StringComparison.OrdinalIgnoreCase)))
                {
                    return SearchFilterEvaluationResult.Mismatch(filter, $"Source '{source}' is not allowed");
                }
            }

            if (criteria.ExcludedSources is { Count: > 0 })
            {
                var source = quality?.Source.ToString() ?? string.Empty;

                if (source.IsNotNullOrWhiteSpace() &&
                    criteria.ExcludedSources.Any(s => string.Equals(s, source, StringComparison.OrdinalIgnoreCase)))
                {
                    return SearchFilterEvaluationResult.Mismatch(filter, $"Source '{source}' is excluded");
                }
            }

            if (criteria.VideoCodecs is { Count: > 0 })
            {
                if (media.VideoCodec.IsNullOrWhiteSpace() ||
                    !criteria.VideoCodecs.Any(c => string.Equals(c, media.VideoCodec, StringComparison.OrdinalIgnoreCase)))
                {
                    return SearchFilterEvaluationResult.Mismatch(filter, $"Video codec '{media.VideoCodec ?? "Unknown"}' is not allowed");
                }
            }

            if (criteria.ExcludedVideoCodecs is { Count: > 0 } && media.VideoCodec.IsNotNullOrWhiteSpace())
            {
                if (criteria.ExcludedVideoCodecs.Any(c => string.Equals(c, media.VideoCodec, StringComparison.OrdinalIgnoreCase)))
                {
                    return SearchFilterEvaluationResult.Mismatch(filter, $"Video codec '{media.VideoCodec}' is excluded");
                }
            }

            if (criteria.AudioCodecs is { Count: > 0 })
            {
                if (media.AudioCodec.IsNullOrWhiteSpace() ||
                    !criteria.AudioCodecs.Any(c => string.Equals(c, media.AudioCodec, StringComparison.OrdinalIgnoreCase)))
                {
                    return SearchFilterEvaluationResult.Mismatch(filter, $"Audio codec '{media.AudioCodec ?? "Unknown"}' is not allowed");
                }
            }

            if (criteria.ExcludedAudioCodecs is { Count: > 0 } && media.AudioCodec.IsNotNullOrWhiteSpace())
            {
                if (criteria.ExcludedAudioCodecs.Any(c => string.Equals(c, media.AudioCodec, StringComparison.OrdinalIgnoreCase)))
                {
                    return SearchFilterEvaluationResult.Mismatch(filter, $"Audio codec '{media.AudioCodec}' is excluded");
                }
            }

            if (criteria.AudioChannels is { Count: > 0 })
            {
                if (media.AudioChannels.IsNullOrWhiteSpace() ||
                    !criteria.AudioChannels.Any(c => string.Equals(c, media.AudioChannels, StringComparison.OrdinalIgnoreCase)))
                {
                    return SearchFilterEvaluationResult.Mismatch(filter, $"Audio channels '{media.AudioChannels ?? "Unknown"}' are not allowed");
                }
            }

            if (criteria.HdrFormats is { Count: > 0 })
            {
                var releaseHdrs = media.HdrFormats ?? new List<string>();
                var hasMatchingHdr = criteria.HdrFormats.Any(wanted =>
                    (string.Equals(wanted, "SDR", StringComparison.OrdinalIgnoreCase) && releaseHdrs.Count == 0) ||
                    releaseHdrs.Any(actual => string.Equals(wanted, actual, StringComparison.OrdinalIgnoreCase)));

                if (!hasMatchingHdr)
                {
                    return SearchFilterEvaluationResult.Mismatch(filter, "Required HDR format not present");
                }
            }

            if ((criteria.Languages is { Count: > 0 }) || (criteria.LanguageIds is { Count: > 0 }))
            {
                var releaseLanguages = subject.Languages ?? new List<Languages.Language>();
                var hasMatchingLanguage = releaseLanguages.Any(lang =>
                    (criteria.LanguageIds != null && criteria.LanguageIds.Contains(lang.Id)) ||
                    (criteria.Languages != null && criteria.Languages.Any(wanted => string.Equals(wanted, lang.Name, StringComparison.OrdinalIgnoreCase))));

                if (!hasMatchingLanguage)
                {
                    return SearchFilterEvaluationResult.Mismatch(filter, "Required language not present");
                }
            }

            if (criteria.Edition.IsNotNullOrWhiteSpace())
            {
                var edition = subject.ParsedMovieInfo?.Edition ?? string.Empty;
                var matchesEdition = edition.Contains(criteria.Edition, StringComparison.OrdinalIgnoreCase) ||
                                     title.Contains(criteria.Edition, StringComparison.OrdinalIgnoreCase);

                if (!matchesEdition)
                {
                    return SearchFilterEvaluationResult.Mismatch(filter, $"Edition '{criteria.Edition}' not found");
                }
            }

            if (criteria.ReleaseGroup.IsNotNullOrWhiteSpace())
            {
                var group = subject.ParsedMovieInfo?.ReleaseGroup ?? string.Empty;

                if (!group.Contains(criteria.ReleaseGroup, StringComparison.OrdinalIgnoreCase))
                {
                    return SearchFilterEvaluationResult.Mismatch(filter, $"Release group '{criteria.ReleaseGroup}' does not match '{group}'");
                }
            }

            if (criteria.ExcludedReleaseGroups is { Count: > 0 })
            {
                var group = subject.ParsedMovieInfo?.ReleaseGroup ?? string.Empty;

                if (group.IsNotNullOrWhiteSpace() &&
                    criteria.ExcludedReleaseGroups.Any(g => g.IsNotNullOrWhiteSpace() && group.Contains(g, StringComparison.OrdinalIgnoreCase)))
                {
                    return SearchFilterEvaluationResult.Mismatch(filter, $"Release group '{group}' is excluded");
                }
            }

            if (criteria.MinSizeGb.HasValue && release.Size < criteria.MinSizeGb.Value * BytesPerGb)
            {
                return SearchFilterEvaluationResult.Mismatch(filter, $"Size is below {criteria.MinSizeGb.Value:0.##} GB");
            }

            if (criteria.MaxSizeGb.HasValue && release.Size > criteria.MaxSizeGb.Value * BytesPerGb)
            {
                return SearchFilterEvaluationResult.Mismatch(filter, $"Size exceeds {criteria.MaxSizeGb.Value:0.##} GB");
            }

            if (criteria.MinSeeders.HasValue && release is TorrentInfo torrent)
            {
                var seeders = torrent.Seeders ?? 0;

                if (seeders < criteria.MinSeeders.Value)
                {
                    return SearchFilterEvaluationResult.Mismatch(filter, $"Seeders {seeders} below minimum {criteria.MinSeeders.Value}");
                }
            }

            if (criteria.MaxAgeDays.HasValue && release.Age > criteria.MaxAgeDays.Value)
            {
                return SearchFilterEvaluationResult.Mismatch(filter, $"Age {release.Age} days exceeds maximum {criteria.MaxAgeDays.Value}");
            }

            if (criteria.RequiredTerms is { Count: > 0 })
            {
                var activeRequired = criteria.RequiredTerms.Where(t => t.IsNotNullOrWhiteSpace()).ToList();

                if (activeRequired.Any())
                {
                    if (criteria.RequireAllTerms)
                    {
                        var missingTerms = activeRequired
                            .Where(term => !_termMatcherService.IsMatch(term, title))
                            .ToList();

                        if (missingTerms.Any())
                        {
                            return SearchFilterEvaluationResult.Mismatch(filter, $"Missing required term(s): {string.Join(", ", missingTerms)}");
                        }
                    }
                    else if (!activeRequired.Any(term => _termMatcherService.IsMatch(term, title)))
                    {
                        return SearchFilterEvaluationResult.Mismatch(filter, $"Missing required term(s): {string.Join(", ", activeRequired)}");
                    }
                }
            }

            if (criteria.IgnoredTerms is { Count: > 0 })
            {
                var matchedIgnored = criteria.IgnoredTerms
                    .Where(t => t.IsNotNullOrWhiteSpace() && _termMatcherService.IsMatch(t, title))
                    .ToList();

                if (matchedIgnored.Any())
                {
                    return SearchFilterEvaluationResult.Mismatch(filter, $"Contains ignored term(s): {string.Join(", ", matchedIgnored)}");
                }
            }

            return SearchFilterEvaluationResult.Match(filter);
        }
    }
}
