# 04 — Mapa de Clases: Búsqueda, Decisión, Descarga e Importación

Cobertura: pipeline central de negocio desde la obtención de releases (`IndexerSearch`, `Indexers`), parsing (`Parser`), puntuación y reglas (`CustomFormats`, `DecisionEngine`), hasta descarga, seguimiento e importación a disco (`Download`, `MediaFiles.MovieImport`).

---

## 1. Búsqueda, Parsing, Custom Formats y Decisión de Descarga

```mermaid
classDiagram
    class MovieSearchService
    class RssSyncService
    class ISearchForReleases {
        <<interface>>
    }
    class ReleaseSearchService
    class IParsingService {
        <<interface>>
    }
    class ParsingService

    class ReleaseInfo {
        +string Title
        +DownloadProtocol Protocol
        +long Size
        +DateTime PublishDate
        +int IndexerId
    }
    class TorrentInfo
    class ParsedMovieInfo {
        +string MovieTitle
        +int Year
        +QualityModel Quality
        +List~Language~ Languages
        +string ReleaseGroup
        +string Edition
    }
    class RemoteMovie {
        +Movie Movie
        +ReleaseInfo Release
        +ParsedMovieInfo ParsedMovieInfo
        +List~CustomFormat~ CustomFormats
        +int CustomFormatScore
    }

    class IMakeDownloadDecision {
        <<interface>>
    }
    class DownloadDecisionMaker
    class IPrioritizeDownloadDecision {
        <<interface>>
    }
    class DownloadDecisionPriorizationService
    class DownloadDecision {
        +RemoteMovie RemoteMovie
        +List~DownloadRejection~ Rejections
        +bool Approved
    }
    class IDownloadDecisionEngineSpecification {
        <<interface>>
        +SpecificationPriority Priority
        +IsSatisfiedBy(RemoteMovie subject, SearchCriteriaBase searchCriteria) DownloadSpecDecision
    }

    class ICustomFormatCalculationService {
        <<interface>>
    }
    class CustomFormatCalculationService
    class ICustomFormatSpecification {
        <<interface>>
    }
    class CustomFormatSpecificationBase {
        <<abstract>>
    }
    class RegexSpecificationBase {
        <<abstract>>
    }

    ReleaseInfo <|-- TorrentInfo
    ISearchForReleases <|.. ReleaseSearchService
    IParsingService <|.. ParsingService
    IMakeDownloadDecision <|.. DownloadDecisionMaker
    IPrioritizeDownloadDecision <|.. DownloadDecisionPriorizationService
    ICustomFormatCalculationService <|.. CustomFormatCalculationService
    ICustomFormatSpecification <|.. CustomFormatSpecificationBase
    CustomFormatSpecificationBase <|-- RegexSpecificationBase

    MovieSearchService --> ISearchForReleases
    RssSyncService --> IParsingService
    ReleaseSearchService --> IParsingService
    MovieSearchService --> IMakeDownloadDecision
    RssSyncService --> IMakeDownloadDecision
    ParsingService ..> RemoteMovie
    RemoteMovie --> ReleaseInfo
    RemoteMovie --> ParsedMovieInfo
    DownloadDecisionMaker --> IDownloadDecisionEngineSpecification : evaluates
    DownloadDecisionMaker --> ICustomFormatCalculationService : calculates formats
    DownloadDecisionMaker ..> DownloadDecision : produces
    DownloadDecisionPriorizationService ..> DownloadDecision : ranks
    CustomFormatCalculationService --> ICustomFormatSpecification
```

---

## 2. Descarga, Seguimiento e Importación en Disco

```mermaid
classDiagram
    class IProcessDownloadDecisions {
        <<interface>>
    }
    class ProcessDownloadDecisions
    class IDownloadService {
        <<interface>>
    }
    class DownloadService
    class DownloadMonitoringService
    class ITrackedDownloadService {
        <<interface>>
    }
    class TrackedDownloadService
    class TrackedDownload {
        +DownloadClientItem DownloadItem
        +RemoteMovie RemoteMovie
        +TrackedDownloadState State
        +TrackedDownloadStatus Status
    }
    class DownloadProcessingService
    class ICompletedDownloadService {
        <<interface>>
    }
    class CompletedDownloadService
    class IFailedDownloadService {
        <<interface>>
    }
    class FailedDownloadService
    class IIgnoredDownloadService {
        <<interface>>
    }
    class IgnoredDownloadService

    class IDownloadedMovieImportService {
        <<interface>>
    }
    class DownloadedMovieImportService
    class IDiskScanService {
        <<interface>>
    }
    class DiskScanService
    class IAggregationService {
        <<interface>>
        +Augment(LocalMovie localMovie, DownloadClientItem downloadClientItem) LocalMovie
    }
    class AggregationService
    class IMakeImportDecision {
        <<interface>>
    }
    class ImportDecisionMaker
    class IImportDecisionEngineSpecification {
        <<interface>>
        +IsSatisfiedBy(LocalMovie localMovie, DownloadClientItem downloadClientItem) ImportSpecDecision
    }
    class IImportApprovedMovie {
        <<interface>>
    }
    class ImportApprovedMovie
    class IUpgradeMediaFiles {
        <<interface>>
    }
    class UpgradeMediaFileService
    class IMoveMovieFiles {
        <<interface>>
    }
    class MovieFileMovingService
    class IManualImportService {
        <<interface>>
    }
    class ManualImportService

    IProcessDownloadDecisions <|.. ProcessDownloadDecisions
    IDownloadService <|.. DownloadService
    ITrackedDownloadService <|.. TrackedDownloadService
    ICompletedDownloadService <|.. CompletedDownloadService
    IFailedDownloadService <|.. FailedDownloadService
    IIgnoredDownloadService <|.. IgnoredDownloadService
    IDownloadedMovieImportService <|.. DownloadedMovieImportService
    IDiskScanService <|.. DiskScanService
    IAggregationService <|.. AggregationService
    IMakeImportDecision <|.. ImportDecisionMaker
    IImportApprovedMovie <|.. ImportApprovedMovie
    IUpgradeMediaFiles <|.. UpgradeMediaFileService
    IMoveMovieFiles <|.. MovieFileMovingService
    IManualImportService <|.. ManualImportService

    ProcessDownloadDecisions --> IDownloadService
    DownloadMonitoringService --> ITrackedDownloadService
    TrackedDownloadService ..> TrackedDownload
    DownloadProcessingService --> ICompletedDownloadService
    DownloadProcessingService --> IFailedDownloadService
    DownloadProcessingService --> IIgnoredDownloadService
    CompletedDownloadService --> IDownloadedMovieImportService
    DownloadedMovieImportService --> IDiskScanService
    DownloadedMovieImportService --> IMakeImportDecision
    DownloadedMovieImportService --> IImportApprovedMovie
    ImportDecisionMaker --> IAggregationService
    ImportDecisionMaker --> IImportDecisionEngineSpecification
    ImportApprovedMovie --> IUpgradeMediaFiles
    UpgradeMediaFileService --> IMoveMovieFiles
    ManualImportService --> IMakeImportDecision
    ManualImportService --> IImportApprovedMovie
```

---

## 3. Especificaciones Verificadas en el Código

### A. `DecisionEngine/Specifications` (`IDownloadDecisionEngineSpecification`)
- **Generales:** `AcceptableSizeSpecification`, `AlreadyImportedSpecification`, `BlockedIndexerSpecification`, `BlocklistSpecification`, `CustomFormatAllowedByProfileSpecification`, `FreeSpaceSpecification`, `HardcodeSubsSpecification`, `LanguageSpecification`, `MaximumSizeSpecification`, `MinimumAgeSpecification`, `NotSampleSpecification`, `ProtocolSpecification`, `QualityAllowedByProfileSpecification`, `QueueSpecification`, `RawDiskSpecification`, `ReleaseRestrictionsSpecification`, `RepackSpecification`, `RequiredIndexerFlagsSpecification`, `RetentionSpecification`, `TorrentSeedingSpecification`, `UpgradableSpecification`, `UpgradeAllowedSpecification`, `UpgradeDiskSpecification`.
- **Solo RSS (`RssSync/`):** `AvailabilitySpecification`, `DelaySpecification`, `DeletedMovieFileSpecification`, `HistorySpecification`, `IndexerTagSpecification`, `MonitoredMovieSpecification`, `PendingSpecification`, `ProperSpecification`.
- **Solo Búsqueda (`Search/`):** `MovieSpecification`.

### B. `CustomFormats/Specifications` (`ICustomFormatSpecification`)
- `EditionSpecification`, `IndexerFlagSpecification`, `LanguageSpecification`, `QualityModifierSpecification`, `ReleaseGroupSpecification`, `ReleaseTitleSpecification`, `ResolutionSpecification`, `SizeSpecification`, `SourceSpecification`, `YearSpecification`.

### C. `MediaFiles/MovieImport/Specifications` (`IImportDecisionEngineSpecification`)
- `AlreadyImportedSpecification`, `FreeSpaceSpecification`, `GrabbedReleaseQualitySpecification`, `HasAudioTrackSpecification`, `MatchesFolderSpecification`, `MatchesGrabSpecification`, `NotMultiPartSpecification`, `NotSampleSpecification`, `NotUnpackingSpecification`, `UpgradeSpecification`.
- **Agregadores (`Aggregation/Aggregators`):** `AggregateEdition`, `AggregateLanguage` (con `IAugmentLanguage`), `AggregateMovie`, `AggregateQuality` (con `IAugmentQuality`), `AggregateReleaseGroup`, `AggregateReleaseInfo`, `AggregateSubtitleInfo`.

### D. Extensiones de Búsqueda Interactiva y Atributos Técnicos (`[SPEC-0002]`, `[ADR-0003]`)
- `SearchCriteriaBase.IndexerIds` (`List<int>`): restringe las consultas de `ReleaseSearchService.MovieSearch(..., indexerIds)` por intersección tras aplicar habilitación interactiva y `Tags`.
- `ReleaseMediaAttributesParser` + `ReleaseMediaAttributes` (`NzbDrone.Core.Parser`): extrae `VideoCodec`, `AudioCodec`, `AudioChannels` y `HdrFormats` desde `ReleaseInfo.Title`.

### E. Filtros de Búsqueda Automáticos (`[SPEC-0003]`, `[SPEC-0004]`, `[SPEC-0006]`, `[ADR-0004]`, `[ADR-0005]`)
- `NzbDrone.Core.SearchFilters`: `SearchFilter` (`Action`: `Hide` | `Reject`, `Criteria`: `SearchFilterCriteria`, `IndexerIds`, `Tags`), `SearchFilterRepository` (`ISearchFilterRepository`), `SearchFilterService` (`ISearchFilterService`, cacheado en memoria vía `ICacheManager` con invalidación en escritura, `EnabledFor(movieTags, indexerId)`), `SearchFilterEvaluator` (`ISearchFilterEvaluator`, reutiliza `RemoteMovie.MediaAttributes`, evalúa inclusiones y exclusiones de resolución/fuente/códecs/grupo, canales, HDR/`SDR`, idiomas por `LanguageIds` o `Languages`, edición, tamaño, seeders, edad, protocolo, `IndexerFlags.G_Freeleech` y términos/regex con modo `AND`/`OR` vía `RequireAllTerms`).
- `SearchFilterSpecification` (`IDownloadDecisionEngineSpecification`): integrado en `DownloadDecisionMaker` (aplica en búsqueda interactiva, automática y RSS Sync), emitiendo `DownloadRejectionReason.SearchFilterHidden` (si falla un filtro `Hide`, con prioridad sobre `Reject`) o `DownloadRejectionReason.SearchFilter` (si falla un filtro `Reject`).
