# 01 — Mapa de Clases: Dominio y Datastore

Cobertura: entidades centrales del dominio (`Movies`, `MediaFiles`, `Profiles`, `CustomFormats`, `Qualities`) y la capa de persistencia dual SQLite / PostgreSQL (`NzbDrone.Core.Datastore`).

---

## 1. Entidades y Agregados del Dominio

```mermaid
classDiagram
    class ModelBase {
        <<abstract>>
        +int Id
    }

    class Entity~T~ {
        <<abstract>>
    }

    class IEmbeddedDocument {
        <<interface>>
    }

    class LazyLoaded~TChild~ {
        +TChild Value
        +bool IsLoaded
    }

    class Movie {
        +int MovieMetadataId
        +bool Monitored
        +MovieStatusType MinimumAvailability
        +int QualityProfileId
        +string Path
        +string RootFolderPath
        +DateTime Added
        +DateTime? LastSearchTime
        +int MovieFileId
        +HashSet~int~ Tags
        +bool HasFile
        +IsAvailable(int delay) bool
    }

    class MovieMetadata {
        +int TmdbId
        +string ImdbId
        +string Title
        +string CleanTitle
        +int Year
        +MovieStatusType Status
        +int CollectionTmdbId
        +DateTime? InCinemas
        +DateTime? PhysicalRelease
        +DateTime? DigitalRelease
        +Ratings Ratings
        +List~string~ Genres
        +List~string~ Keywords
        +List~AlternativeTitle~ AlternativeTitles
        +List~MovieTranslation~ Translations
        +IsRecentMovie bool
    }

    class MovieFile {
        +int MovieId
        +string RelativePath
        +string Path
        +long Size
        +DateTime DateAdded
        +string SceneName
        +string ReleaseGroup
        +string Edition
        +QualityModel Quality
        +IndexerFlags IndexerFlags
        +MediaInfoModel MediaInfo
        +List~Language~ Languages
    }

    class QualityProfile {
        +string Name
        +bool UpgradeAllowed
        +int Cutoff
        +int MinFormatScore
        +int CutoffFormatScore
        +int MinUpgradeFormatScore
        +Language Language
        +List~QualityProfileQualityItem~ Items
        +List~ProfileFormatItem~ FormatItems
    }

    class CustomFormat {
        +string Name
        +bool IncludeCustomFormatWhenRenaming
        +List~ICustomFormatSpecification~ Specifications
    }

    class QualityDefinition {
        +Quality Quality
        +string Title
        +double? MinSize
        +double? MaxSize
        +double? PreferredSize
    }

    class DelayProfile
    class ReleaseProfile
    class MovieCollection
    class RootFolder
    class Tag
    class Blocklist
    class MovieHistory
    class DownloadHistory
    class PendingRelease
    class AutoTag

    ModelBase <|-- Entity~T~
    ModelBase <|-- Movie
    Entity~T~ <|-- MovieMetadata
    ModelBase <|-- MovieFile
    ModelBase <|-- QualityProfile
    ModelBase <|-- CustomFormat
    ModelBase <|-- QualityDefinition
    ModelBase <|-- DelayProfile
    ModelBase <|-- ReleaseProfile
    ModelBase <|-- MovieCollection
    ModelBase <|-- RootFolder
    ModelBase <|-- Tag
    ModelBase <|-- Blocklist
    ModelBase <|-- MovieHistory
    ModelBase <|-- DownloadHistory
    ModelBase <|-- PendingRelease
    ModelBase <|-- AutoTag

    Movie --> LazyLoaded~MovieMetadata~ : MovieMetadata
    Movie --> QualityProfile : QualityProfileId
    Movie "0..1" --> "0..1" MovieFile : MovieFileId
    QualityProfile *-- CustomFormat : FormatItems
```

---

## 2. Arquitectura de Persistencia (`NzbDrone.Core.Datastore`)

```mermaid
classDiagram
    class IDatabase {
        <<interface>>
        +DatabaseType DatabaseType
        +OpenConnection() IDbConnection
        +Query~T~(SqlBuilder builder) IEnumerable~T~
        +QueryDistinct~T~(SqlBuilder builder) IEnumerable~T~
    }

    class Database {
        +DatabaseType DatabaseType
    }

    class MainDatabase
    class LogDatabase

    class IDbFactory {
        <<interface>>
        +Create(MigrationType migrationType) IDatabase
    }

    class DbFactory

    class IBasicRepository~TModel~ {
        <<interface>>
        +All() IEnumerable~TModel~
        +Count() int
        +Get(int id) TModel
        +Find(int id) TModel
        +Insert(TModel model) TModel
        +Update(TModel model) TModel
        +Upsert(TModel model) TModel
        +Delete(int id) void
        +GetPaged(PagingSpec~TModel~ pagingSpec) PagingSpec~TModel~
    }

    class BasicRepository~TModel~ {
        #IDatabase _database
        #string _table
        -IEventAggregator _eventAggregator
        -ResiliencePipeline RetryStrategy
    }

    class TableMapping {
        <<static>>
        +TableMapper Mapper
        +Map() void
    }

    class TableMapper
    class SqlBuilder
    class PagingSpec~TModel~
    class NzbDroneMigrationBase {
        <<abstract>>
    }
    class IEventAggregator {
        <<interface>>
    }

    IDatabase <|.. Database
    Database <|-- MainDatabase
    Database <|-- LogDatabase
    IDbFactory <|.. DbFactory
    DbFactory ..> IDatabase : creates
    IBasicRepository~TModel~ <|.. BasicRepository~TModel~
    BasicRepository~TModel~ --> IDatabase : queries via Dapper
    BasicRepository~TModel~ --> IEventAggregator : publishes ModelEvent
    BasicRepository~TModel~ ..> TableMapping : reads mappings
    BasicRepository~TModel~ ..> SqlBuilder : builds SQL
    BasicRepository~TModel~ ..> PagingSpec~TModel~ : pagination
    TableMapping --> TableMapper
```

### Detalles clave de implementación
- **Motores soportados:** `DatabaseType` soporta **SQLite** (`System.Data.SQLite` / `SourceGear.sqlite3`) y **PostgreSQL** (`Npgsql`).
- **Resiliencia en escritura:** `BasicRepository<TModel>` incorpora un `ResiliencePipeline` de **Polly** con backoff exponencial (máximo 3 reintentos) ante `SQLiteErrorCode.Busy`.
- **Migraciones:** `NzbDroneMigrationBase` hereda de `FluentMigrator.Migration`. Existen **141 migraciones** en `src/NzbDrone.Core/Datastore/Migration/` (última: `243_mediainfo_multiple_streams.cs`).
- **TypeHandlers Dapper (`TableMapping.RegisterMappers`):** Registra automáticamente `EmbeddedDocumentConverter<T>` para implementaciones de `IEmbeddedDocument`, `ProviderSettingConverter` para implementaciones de `IProviderConfig`, y conversores específicos (`DapperUtcConverter`, `QualityIntConverter`, `LanguageIntConverter`, `OsPathConverter`, `GuidConverter`, `TimeSpanConverter`, `CommandConverter`, `SystemVersionConverter`).

---

## 3. Catálogo de Tablas en `TableMapping.cs`

| Entidad C# | Tabla SQL | Relaciones / Propiedades ignoradas |
| ---------- | --------- | ---------------------------------- |
| `Config` | `Config` | — |
| `RootFolder` | `RootFolders` | Ignora `Accessible`, `FreeSpace`, `TotalSpace` |
| `ScheduledTask` | `ScheduledTasks` | Ignora `Priority` |
| `IndexerDefinition` | `Indexers` | Ignora `ImplementationName`, `Enable`, `Protocol`, `SupportsRss`, `SupportsSearch` |
| `ImportListDefinition` | `ImportLists` | Ignora `ImplementationName`, `ListType`, `MinRefreshInterval`, `Enable` |
| `NotificationDefinition` | `Notifications` | Ignora `ImplementationName` y banderas `SupportsOn*` |
| `MetadataDefinition` | `Metadata` | Ignora `ImplementationName`, `Tags` |
| `DownloadClientDefinition` | `DownloadClients` | Ignora `ImplementationName`, `Protocol` |
| `MovieHistory` | `History` | — |
| `MovieFile` | `MovieFiles` | Ignora `Path` |
| `Movie` | `Movies` | `HasOne(MovieMetadata, MovieMetadataId)`; ignora `RootFolderPath`, `Title`, `Year`, `TmdbId`, `ImdbId` |
| `ImportListMovie` | `ImportListMovies` | `HasOne(MovieMetadata, MovieMetadataId)`; ignora `Title`, `Year`, `TmdbId`, `ImdbId` |
| `AlternativeTitle` | `AlternativeTitles` | — |
| `MovieTranslation` | `MovieTranslations` | — |
| `Credit` | `Credits` | — |
| `ImportListExclusion` | `ImportExclusions` | — |
| `QualityDefinition` | `QualityDefinitions` | Ignora `GroupName`, `Weight` |
| `CustomFormat` | `CustomFormats` | — |
| `QualityProfile` | `QualityProfiles` | — |
| `Log` | `Logs` | Vive en `LogDatabase` |
| `NamingConfig` | `NamingConfig` | — |
| `Blocklist` | `Blocklist` | — |
| `MetadataFile` | `MetadataFiles` | — |
| `SubtitleFile` | `SubtitleFiles` | — |
| `OtherExtraFile` | `ExtraFiles` | — |
| `PendingRelease` | `PendingReleases` | Ignora `RemoteMovie` |
| `RemotePathMapping` | `RemotePathMappings` | — |
| `Tag` | `Tags` | — |
| `ReleaseProfile` | `ReleaseProfiles` | — |
| `DelayProfile` | `DelayProfiles` | — |
| `User` | `Users` | — |
| `CommandModel` | `Commands` | Ignora `Message` |
| `IndexerStatus` / `DownloadClientStatus` / `ImportListStatus` / `NotificationStatus` | Mismo nombre en singular | — |
| `CustomFilter` | `CustomFilters` | — |
| `DownloadHistory` | `DownloadHistory` | — |
| `UpdateHistory` | `UpdateHistory` | — |
| `MovieMetadata` | `MovieMetadata` | Ignora `Translations` (join manual cuando aplica) |
| `MovieCollection` | `Collections` | — |
| `AutoTag` | `AutoTagging` | — |
| `SearchFilter` | `SearchFilters` | Migración `244_add_search_filters`; `Criteria`, `IndexerIds` y `Tags` serializados como JSON (`[SPEC-0003]`) |
