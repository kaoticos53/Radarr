using FluentAssertions;
using NUnit.Framework;
using NzbDrone.Core.Datastore.Migration;
using NzbDrone.Core.Test.Framework;

namespace NzbDrone.Core.Test.Datastore.Migration
{
    [TestFixture]
    public class add_search_filtersFixture : MigrationTest<add_search_filters>
    {
        [Test]
        public void should_create_search_filters_table()
        {
            var db = WithMigrationTestDb();

            var items = db.Query<SearchFilter244>("SELECT \"Id\", \"Name\" FROM \"SearchFilters\"");

            items.Should().BeEmpty();
        }

        private sealed class SearchFilter244
        {
            public int Id { get; set; }
            public string Name { get; set; }
        }
    }
}
