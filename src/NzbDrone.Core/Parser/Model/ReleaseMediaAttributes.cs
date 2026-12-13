using System.Collections.Generic;

namespace NzbDrone.Core.Parser.Model
{
    public class ReleaseMediaAttributes
    {
        public ReleaseMediaAttributes()
        {
            HdrFormats = new List<string>();
        }

        public string VideoCodec { get; set; }
        public string AudioCodec { get; set; }
        public string AudioChannels { get; set; }
        public List<string> HdrFormats { get; set; }
    }
}
