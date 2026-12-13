using FluentMigrator;
using NzbDrone.Core.Datastore.Migration.Framework;

namespace NzbDrone.Core.Datastore.Migration
{
    [Migration(244)]
    public class add_search_filters : NzbDroneMigrationBase
    {
        protected override void MainDbUpgrade()
        {
            Create.TableForModel("SearchFilters")
                .WithColumn("Name").AsString().Unique()
                .WithColumn("Enabled").AsBoolean().WithDefaultValue(true)
                .WithColumn("Action").AsInt32().WithDefaultValue(0)
                .WithColumn("Criteria").AsString().WithDefaultValue("{}")
                .WithColumn("IndexerIds").AsString().WithDefaultValue("[]")
                .WithColumn("Tags").AsString().WithDefaultValue("[]");
        }
    }
}
