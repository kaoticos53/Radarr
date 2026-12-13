using System.Collections.Generic;
using System.Text.RegularExpressions;
using NzbDrone.Core.Parser.Model;

namespace NzbDrone.Core.Parser
{
    public static class ReleaseMediaAttributesParser
    {
        private static readonly (string Name, Regex Pattern)[] VideoCodecRules =
        {
            ("AV1", new Regex(@"\bAV1\b", RegexOptions.Compiled | RegexOptions.IgnoreCase)),
            ("HEVC", new Regex(@"\b(?:[xh][\s._-]?265|HEVC)\b", RegexOptions.Compiled | RegexOptions.IgnoreCase)),
            ("H.264", new Regex(@"\b(?:[xh][\s._-]?264|AVC)\b", RegexOptions.Compiled | RegexOptions.IgnoreCase)),
            ("VP9", new Regex(@"\bVP9\b", RegexOptions.Compiled | RegexOptions.IgnoreCase)),
            ("VC-1", new Regex(@"\bVC[\s._-]?1\b", RegexOptions.Compiled | RegexOptions.IgnoreCase)),
            ("MPEG-2", new Regex(@"\bMPEG[\s._-]?2\b", RegexOptions.Compiled | RegexOptions.IgnoreCase)),
            ("XviD", new Regex(@"\bXviD\b", RegexOptions.Compiled | RegexOptions.IgnoreCase)),
            ("DivX", new Regex(@"\bDivX\b", RegexOptions.Compiled | RegexOptions.IgnoreCase))
        };

        private static readonly (string Name, Regex Pattern)[] AudioCodecRules =
        {
            ("TrueHD Atmos", new Regex(@"\bTrueHD\b.*\bAtmos\b|\bAtmos\b.*\bTrueHD\b", RegexOptions.Compiled | RegexOptions.IgnoreCase)),
            ("TrueHD", new Regex(@"\bTrueHD\b", RegexOptions.Compiled | RegexOptions.IgnoreCase)),
            ("DTS-X", new Regex(@"\bDTS[\s._-]?X\b", RegexOptions.Compiled | RegexOptions.IgnoreCase)),
            ("DTS-HD MA", new Regex(@"\bDTS[\s._-]?HD[\s._-]?MA\b", RegexOptions.Compiled | RegexOptions.IgnoreCase)),
            ("DTS-HD", new Regex(@"\bDTS[\s._-]?HD\b", RegexOptions.Compiled | RegexOptions.IgnoreCase)),
            ("DTS", new Regex(@"\bDTS\b", RegexOptions.Compiled | RegexOptions.IgnoreCase)),
            ("DDP Atmos", new Regex(@"(?:^|[\s._-])(?:DDP|DD\+|E[\s._-]?AC[\s._-]?3)(?:[\s._-]|\d).*?\bAtmos\b|\bAtmos\b.*?(?:^|[\s._-])(?:DDP|DD\+|E[\s._-]?AC[\s._-]?3)(?=[\s._-]|\d|\b)", RegexOptions.Compiled | RegexOptions.IgnoreCase)),
            ("DDP", new Regex(@"(?:^|[\s._-])(?:DDP|DD\+|E[\s._-]?AC[\s._-]?3)(?=[\s._-]|\d|\b)", RegexOptions.Compiled | RegexOptions.IgnoreCase)),
            ("DD", new Regex(@"\b(?:AC[\s._-]?3|Dolby[\s._-]?Digital)\b|(?:^|[\s._-])DD(?=[1257][.\s]?[01]\b|\b)", RegexOptions.Compiled | RegexOptions.IgnoreCase)),
            ("FLAC", new Regex(@"\bFLAC\b", RegexOptions.Compiled | RegexOptions.IgnoreCase)),
            ("PCM", new Regex(@"\bL?PCM\b", RegexOptions.Compiled | RegexOptions.IgnoreCase)),
            ("Opus", new Regex(@"\bOpus\b", RegexOptions.Compiled | RegexOptions.IgnoreCase)),
            ("AAC", new Regex(@"\bAAC\d?(?:\.\d)?\b", RegexOptions.Compiled | RegexOptions.IgnoreCase)),
            ("MP3", new Regex(@"\bMP3\b", RegexOptions.Compiled | RegexOptions.IgnoreCase))
        };

        private static readonly Regex AudioChannelsRegex = new Regex(
            @"(?:^|[\s._-]|(?:DDP|DD|AC3|AAC|DTS|TrueHD|FLAC|Opus|Atmos))(?<channels>7\.1|5\.1|2\.0|1\.0)(?:$|[\s._\-\)\]])",
            RegexOptions.Compiled | RegexOptions.IgnoreCase);

        private static readonly Regex DolbyVisionRegex = new Regex(
            @"(?<![A-Za-z0-9])(?:DoVi|Dolby[\s._-]?Vision|DV)(?![A-Za-z0-9])",
            RegexOptions.Compiled | RegexOptions.IgnoreCase);

        private static readonly Regex Hdr10PlusRegex = new Regex(
            @"\bHDR10(?:\+|[\s._-]?Plus)(?![A-Za-z0-9])",
            RegexOptions.Compiled | RegexOptions.IgnoreCase);

        private static readonly Regex Hdr10Regex = new Regex(
            @"\bHDR10\b(?!\+|[\s._-]?Plus)",
            RegexOptions.Compiled | RegexOptions.IgnoreCase);

        private static readonly Regex HdrGenericRegex = new Regex(
            @"\bHDR\b",
            RegexOptions.Compiled | RegexOptions.IgnoreCase);

        private static readonly Regex HlgRegex = new Regex(
            @"\bHLG\b",
            RegexOptions.Compiled | RegexOptions.IgnoreCase);

        public static ReleaseMediaAttributes Parse(string releaseTitle)
        {
            var attributes = new ReleaseMediaAttributes();

            if (string.IsNullOrWhiteSpace(releaseTitle))
            {
                return attributes;
            }

            attributes.VideoCodec = MatchFirst(releaseTitle, VideoCodecRules);
            attributes.AudioCodec = MatchFirst(releaseTitle, AudioCodecRules);

            var channelsMatch = AudioChannelsRegex.Match(releaseTitle);
            if (channelsMatch.Success)
            {
                attributes.AudioChannels = channelsMatch.Groups["channels"].Value;
            }

            attributes.HdrFormats = ParseHdrFormats(releaseTitle);

            return attributes;
        }

        private static string MatchFirst(string input, (string Name, Regex Pattern)[] rules)
        {
            foreach (var (name, pattern) in rules)
            {
                if (pattern.IsMatch(input))
                {
                    return name;
                }
            }

            return null;
        }

        private static List<string> ParseHdrFormats(string releaseTitle)
        {
            var formats = new List<string>();

            if (DolbyVisionRegex.IsMatch(releaseTitle))
            {
                formats.Add("Dolby Vision");
            }

            var hasSpecificHdr = false;

            if (Hdr10PlusRegex.IsMatch(releaseTitle))
            {
                formats.Add("HDR10+");
                hasSpecificHdr = true;
            }
            else if (Hdr10Regex.IsMatch(releaseTitle))
            {
                formats.Add("HDR10");
                hasSpecificHdr = true;
            }

            if (!hasSpecificHdr && HdrGenericRegex.IsMatch(releaseTitle))
            {
                formats.Add("HDR");
            }

            if (HlgRegex.IsMatch(releaseTitle))
            {
                formats.Add("HLG");
            }

            return formats;
        }
    }
}
