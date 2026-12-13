# 05 — Mapa de Clases: Host, HTTP, API V3 y Frontend

Cobertura: arranque y configuración ASP.NET Core (`NzbDrone.Host`), infraestructura REST/Auth (`Radarr.Http`), controladores versionados (`Radarr.Api.V3`) y arquitectura cliente (`frontend/src`).

---

## 1. Host, Pipeline HTTP y Controladores REST (`Radarr.Http` + `Radarr.Api.V3`)

```mermaid
classDiagram
    class Bootstrap {
        <<static>>
        +List~string~ ASSEMBLIES
        +Start(string[] args, Action~IHostBuilder~ trayCallback) void
    }

    class Startup {
        +IConfiguration Configuration
        +ConfigureServices(IServiceCollection services) void
    }

    class Controller
    class RestResource {
        <<abstract>>
        +int Id
        +string ResourceName
    }

    class RestController~TResource~ {
        <<abstract>>
        #ResourceValidator~TResource~ PostValidator
        #ResourceValidator~TResource~ PutValidator
        #ResourceValidator~TResource~ SharedValidator
        #GetResourceById(int id)* TResource
        +OnActionExecuting(ActionExecutingContext context) void
    }

    class RestControllerWithSignalR~TResource, TModel~ {
        <<abstract>>
        #string Resource
        +Handle(ModelEvent~TModel~ message) void
        #BroadcastResourceChange(ModelAction action, int id) void
    }

    class ProviderControllerBase~TProviderResource, TBulkProviderResource, TProvider, TProviderDefinition~ {
        <<abstract>>
    }

    class ApiKeyAuthenticationHandler
    class StaticResourceController

    Bootstrap ..> Startup : configures web host
    Controller <|-- RestController~TResource~
    Controller <|-- StaticResourceController
    RestController~TResource~ <|-- RestControllerWithSignalR~TResource, TModel~
    RestControllerWithSignalR~TResource, TModel~ <|-- ProviderControllerBase~TProviderResource, TBulkProviderResource, TProvider, TProviderDefinition~
    RestController~TResource~ ..> RestResource : validates and serves
    Startup ..> ApiKeyAuthenticationHandler : registers auth
```

### Puntos clave del Host (`NzbDrone.Host`)
- **Contenedor DI:** DryIoc (`5.4.3`) integrado vía `DryIocServiceProviderFactory`, registrando automáticamente servicios de `Radarr.Host`, `Radarr.Core`, `Radarr.SignalR`, `Radarr.Api.V3` y `Radarr.Http`.
- **Modos de ejecución:** `Bootstrap.Start` distingue entre modo interactivo/servicio (`ApplicationModes.Interactive`, `ApplicationModes.Service`) y utilidades CLI ruteadas por `UtilityModeRouter`.
- **Serialización y OpenAPI:** `STJson.ApplySerializerSettings` unifica `System.Text.Json`; `Swashbuckle.AspNetCore` genera el documento OpenAPI `v3` con esquemas de seguridad `X-Api-Key` (header) y `apikey` (query).

---

## 2. Inventario de Controladores en `src/Radarr.Api.V3`

| Dominio funcional | Controladores en `Radarr.Api.V3` |
| ----------------- | -------------------------------- |
| **Películas y Colecciones** | `MovieController`, `MovieControllerWithSignalR`, `MovieEditorController`, `MovieFolderController`, `MovieImportController`, `MovieLookupController`, `RenameMovieController`, `AlternativeTitleController`, `CollectionController`, `CreditController` |
| **Archivos y Media** | `MovieFileController`, `ExtraFileController`, `MediaCoverController`, `ManualImportController`, `ParseController` |
| **Calendario, Cola, Historial y Wanted** | `CalendarController`, `CalendarFeedController`, `QueueController`, `QueueActionController`, `QueueDetailsController`, `QueueStatusController`, `HistoryController`, `BlocklistController`, `CutoffController`, `MissingController` |
| **Providers y Releases** | `ProviderControllerBase`, `IndexerController`, `IndexerFlagController`, `ReleaseController`, `ReleaseControllerBase`, `ReleasePushController`, `DownloadClientController`, `ImportListController`, `ImportListExclusionController`, `ImportListMoviesController`, `NotificationController`, `MetadataController` |
| **Perfiles, Calidades, Formatos y Etiquetas** | `QualityProfileController`, `QualityProfileSchemaController`, `QualityDefinitionController`, `DelayProfileController`, `ReleaseProfileController`, `LanguageController`, `CustomFormatController`, `AutoTaggingController`, `CustomFilterController`, `TagController`, `TagDetailsController` |
| **Configuración (`/config/*`)** | `ConfigController`, `DownloadClientConfigController`, `HostConfigController`, `ImportListConfigController`, `IndexerConfigController`, `MediaManagementConfigController`, `MetadataConfigController`, `NamingConfigController`, `UiConfigController` |
| **Sistema, Comandos y Almacenamiento** | `SystemController`, `BackupController`, `TaskController`, `CommandController`, `HealthController`, `UpdateController`, `LogController`, `LogFileController`, `LogFileControllerBase`, `UpdateLogFileController`, `DiskSpaceController`, `FileSystemController`, `RootFolderController`, `RemotePathMappingController`, `LocalizationController` |

---

## 3. Arquitectura Frontend (`frontend/src/`)

```mermaid
flowchart TD
    App["App.tsx (Entry SPA)"]
    TQuery["QueryClientProvider (@tanstack/react-query 5)"]
    Redux["Redux Provider (createAppStore)"]
    Router["ConnectedRouter (react-router v5)"]
    Theme["ApplyTheme + Page Layout"]
    Routes["AppRoutes.tsx"]

    subgraph StateManagement["Gestión de Estado Híbrida"]
        ReduxStore["Store/Actions + Store/Selectors + App/State/*AppState.ts"]
        QueryHooks["Hooks y Queries @tanstack/react-query"]
        SignalRClient["@microsoft/signalr -> Actualización de caché/store"]
    end

    subgraph FeatureModules["Módulos Funcionales (frontend/src)"]
        MoviesUI["Movie / AddMovie / DiscoverMovie / Collection / Calendar"]
        ActivityUI["Activity / Wanted / InteractiveImport / InteractiveSearch / Organize / Parse"]
        AdminUI["Settings / System / Components / Utilities"]
    end

    App --> TQuery --> Redux --> Router --> Theme --> Routes
    Routes --> FeatureModules
    FeatureModules --> ReduxStore
    FeatureModules --> QueryHooks
    SignalRClient --> ReduxStore
    SignalRClient --> QueryHooks
```

### Convenciones verificadas en `frontend/src`
- **Estado híbrido (`[ADR-0006]`, `[SPEC-0007]`):** Las secciones históricas consumen `Store/Actions` (`redux-actions`, `redux-thunk`, `reselect`) con tipos en `App/State/*AppState.ts` (`MoviesAppState`, `QueueAppState`, `SettingsAppState`, `CommandAppState`, etc.), mientras que las vistas nuevas y refactorizaciones utilizan TypeScript + `@tanstack/react-query` (`useApiQuery` / `useMutation`).
- **Búsqueda interactiva y filtro avanzado (`[SPEC-0002]`):** `ReleaseController.GetReleases(movieId, indexerIds)` acepta preselección de indexadores y `ReleaseResource` expone `Resolution`, `Source`, `VideoCodec`, `AudioCodec`, `AudioChannels` y `HdrFormats`. En UI, `InteractiveSearch.tsx` integra `InteractiveSearchAdvancedFilter` + `releaseAdvancedFilter.ts` sobre `releaseActions.js` (incluyendo operadores `regex`/`notRegex` y guardado en `CustomFilters`).
- **Filtros de búsqueda automáticos (`[SPEC-0003]`, `[SPEC-0004]`, `[SPEC-0005]`, `[SPEC-0006]`, `[ADR-0004]`, `[ADR-0005]`):** `SearchFilterController` (`/api/v3/searchfilter`) expone CRUD validado con FluentValidation (incluyendo sintaxis/modificadores `/regex/flags` vía `PerlRegexFactory`), probador en vivo `POST /api/v3/searchfilter/test` e importación masiva `POST /api/v3/searchfilter/import` (`rename`/`skip`/`overwrite`); `ReleaseResourceMapper` reutiliza `RemoteMovie.MediaAttributes` y `ReleaseController.GetReleases`/`GetMovieReleases`/`GetRss` aplica `includeHidden` (`false` por defecto, ocultando rechazos `SearchFilterHidden`) emitiendo `X-Radarr-Hidden-Release-Count`. En UI, `frontend/src/Settings/SearchFilters/` gestiona filtros, exclusiones, modo `AND`, presets (`searchFilterPresets.ts`), exportar/importar JSON (`ImportSearchFiltersModal.tsx`) y el modal modularizado (`EditSearchFilterModalContent.tsx`, `useSearchFilterDraft.ts`, `Sections/*`) exclusivamente vía `@tanstack/react-query` (`useSearchFilters.ts`, `useSearchFilterOptions.ts`, sin dependencias Redux) accesible en `/settings/searchfilters`, y `InteractiveSearch` muestra el banner de ocultos (`releaseActions.js`), el toggle `includeHidden` y el botón *Save as Search Filter*.
- **Localización:** Todas las etiquetas visibles en UI usan `translate('Key')` contra `src/NzbDrone.Core/Localization/Core/en.json`.
- **Calidad estática:** ESLint (`frontend/.eslintrc.js`), Stylelint (`frontend/.stylelintrc`) y Prettier (`frontend/.prettierrc.json`), compilados con Webpack 5 + Babel/ts-loader (`frontend/build/webpack.config.js`).
