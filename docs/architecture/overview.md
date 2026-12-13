# Visión General de la Arquitectura de Radarr

Radarr es un monolito modular en **.NET 10 (C#)** con frontend SPA en **React 18 + TypeScript**. La solución [`src/Radarr.sln`](../../src/Radarr.sln) agrupa **25 proyectos** (13 proyectos de producto/plataforma y 12 proyectos de pruebas y utilidades de test) y un núcleo de dominio (`NzbDrone.Core`) organizado en **49 carpetas funcionales**.

> [!NOTE]
> Según [`src/Directory.Build.props`](../../src/Directory.Build.props), los proyectos `Radarr.*` heredan el prefijo de namespace `NzbDrone.*` (`Radarr.Core` -> `NzbDrone.Core`, `Radarr.Common` -> `NzbDrone.Common`, `Radarr.Host` -> `NzbDrone.Host`, `Radarr.SignalR` -> `NzbDrone.SignalR`), mientras que `Radarr.Http` y `Radarr.Api.V3` usan los namespaces `Radarr.Http.*` y `Radarr.Api.V3.*`.

---

## 1. Grafo de Proyectos y Dependencias (`src/Radarr.sln`)

```mermaid
flowchart TD
    subgraph Entrypoints["Host y Ejecutables"]
        RadarrWin["Radarr (src/NzbDrone - net10.0-windows)"]
        RadarrConsole["Radarr.Console (src/NzbDrone.Console)"]
        RadarrHost["Radarr.Host (src/NzbDrone.Host)"]
        RadarrUpdate["Radarr.Update (src/NzbDrone.Update)"]
    end

    subgraph Platform["Plataforma y Servicios"]
        RadarrWindows["Radarr.Windows (src/NzbDrone.Windows)"]
        RadarrMono["Radarr.Mono (src/NzbDrone.Mono)"]
        SvcInst["ServiceInstall / ServiceUninstall"]
    end

    subgraph Web["Capa Web, API y Tiempo Real"]
        ApiV3["Radarr.Api.V3 (src/Radarr.Api.V3)"]
        Http["Radarr.Http (src/Radarr.Http)"]
        SignalR["Radarr.SignalR (src/NzbDrone.SignalR)"]
    end

    subgraph CoreLayer["Núcleo de Dominio e Infraestructura"]
        Core["Radarr.Core (src/NzbDrone.Core)"]
        Common["Radarr.Common (src/NzbDrone.Common)"]
    end

    subgraph Frontend["Frontend SPA"]
        ReactUI["frontend/ (React 18 + TypeScript + Redux + TanStack Query)"]
    end

    RadarrWin --> RadarrHost
    RadarrWin --> RadarrWindows
    RadarrConsole --> RadarrHost

    RadarrHost --> ApiV3
    RadarrHost --> Http
    RadarrHost --> SignalR
    RadarrHost --> Core
    RadarrHost --> Common

    ApiV3 --> Core
    ApiV3 --> Http
    Http --> Core
    Http --> SignalR
    SignalR --> Core
    SignalR --> Common

    Core --> Common
    RadarrWindows --> Common
    RadarrMono --> Common
    RadarrUpdate --> Common

    ReactUI -. "REST /api/v3 + SignalR" .-> ApiV3
    ReactUI -. "WebSocket /signalr" .-> SignalR
```

### Proyectos de Pruebas (12 proyectos)
- **Utilidades compartidas:** `Radarr.Test.Common` (clases base `TestBase`, `LoggingTest`), `Radarr.Test.Dummy`.
- **Suites unitarias / integración / automatización:** `Radarr.Common.Test`, `Radarr.Core.Test` (`CoreTest`, `DbTest`, `MigrationTest`), `Radarr.Host.Test`, `Radarr.Api.Test`, `Radarr.Integration.Test`, `Radarr.Automation.Test`, `Radarr.Libraries.Test`, `Radarr.Mono.Test`, `Radarr.Windows.Test`, `Radarr.Update.Test`.

---

## 2. Flujo End-to-End del Dominio (Ciclo de Vida de una Película)

```mermaid
flowchart LR
    Add["1. Alta y Metadata (AddMovieService / RefreshMovieService)"]
    Search["2. Búsqueda y RSS (MoviesSearchService / RssSyncService)"]
    Parse["3. Parsing (ParsingService / QualityParser)"]
    Decide["4. Decisión y Prioridad (DownloadDecisionMaker)"]
    Grab["5. Descarga (DownloadService / IDownloadClient)"]
    Track["6. Seguimiento (DownloadMonitoringService / TrackedDownloadService)"]
    Import["7. Importación (DownloadedMovieImportService / ImportDecisionMaker)"]
    Move["8. Organización (ImportApprovedMovie / MovieFileMovingService)"]
    Notify["9. Eventos y UI (EventAggregator / NotificationService / MessageHub)"]

    Add --> Search --> Parse --> Decide --> Grab --> Track --> Import --> Move --> Notify
```

---

## 3. Mapa de Módulos de `src/NzbDrone.Core` (49 carpetas)

| Contexto / Área | Carpetas en `src/NzbDrone.Core` | Responsabilidad principal |
| --------------- | ------------------------------- | ------------------------- |
| **Catálogo y Metadatos** | `Movies`, `MovieStats`, `MetadataSource`, `MediaCover`, `RootFolders`, `AutoTagging`, `Tags`, `CustomFilters` | Entidades `Movie`, `MovieMetadata`, colecciones, créditos, traducciones, metadatos externos, carátulas y auto-etiquetado |
| **Calidad, Reglas y Parsing** | `Qualities`, `Profiles`, `CustomFormats`, `Languages`, `Parser` | Definiciones/perfiles de calidad, delay y release; formatos personalizados (`CustomFormat`); parsing de títulos, idiomas y calidades |
| **Búsqueda y Decisión** | `IndexerSearch`, `DecisionEngine`, `Blocklisting` | Criterios de búsqueda manual/automática, evaluación de especificaciones de descarga, priorización y blocklist |
| **Descargas y Cola** | `Download`, `Queue`, `History`, `RemotePathMappings` | Envío a clientes de descarga, monitorización de `TrackedDownload`, releases pendientes, historial y mapeos remotos |
| **Archivos y Organización** | `MediaFiles`, `Organizer`, `Extras`, `DiskSpace` | Escaneo en disco, agregación, importación manual/automática, renombrado, archivos extra (subtítulos/NFO) y papelera |
| **Integraciones (`ThingiProvider`)** | `ThingiProvider`, `Indexers`, `ImportLists`, `Notifications` | Abstracción extensible para proveedores configurables (indexadores, listas, notificaciones, clientes, metadata) |
| **Persistencia y Mensajería** | `Datastore`, `Messaging`, `Jobs`, `ProgressMessaging`, `Housekeeping` | Repositorios Dapper, `TableMapping`, 141 migraciones SQLite/PostgreSQL, `EventAggregator`, cola de comandos y tareas |
| **Plataforma y Operación** | `Analytics`, `Annotations`, `Authentication`, `Backup`, `Caching`, `Configuration`, `Exceptions`, `HealthCheck`, `Http`, `Instrumentation`, `Lifecycle`, `Localization`, `Properties`, `Security`, `Update`, `Validation` | Arranque/ciclo de vida, auth, configuración, caché, health checks, backups, actualizaciones, validación y `en.json` |

---

## 4. Reglas de Fronteras y Guía Rápida de Cambios

- **Inversión de dependencias:** Ningún servicio de `NzbDrone.Core` puede depender de controladores HTTP, DTOs `RestResource` ni hubs SignalR. La capa API V3 traduce modelos de dominio a recursos REST y escucha eventos del dominio vía `IHandle<TEvent>`.
- **Contratos internos:** Preferir interfaces por capacidad (`IAddMovieService`, `IMakeDownloadDecision`, `IMakeImportDecision`, `IBasicRepository<T>`) registradas automáticamente por convención mediante DryIoc (`Bootstrap.ASSEMBLIES`).

| Tipo de cambio | Dónde intervenir | Mapa de clases de referencia |
| -------------- | ---------------- | ---------------------------- |
| Nueva entidad o columna en BD | `NzbDrone.Core` + `TableMapping.cs` + nueva migración `NzbDroneMigrationBase` | [01 - Dominio y Datastore](class-maps/01-domain-and-datastore.md) |
| Nuevo trabajo en segundo plano o evento | `Command` + `IExecute<T>` o `IEvent` + `IHandle<T>` | [02 - Mensajería y Jobs](class-maps/02-messaging-and-jobs.md) |
| Nuevo indexador, cliente, lista o notificador | Implementación de `ThingiProvider` (`*Base<TSettings>`, `*Settings`) | [03 - Sistema de Providers](class-maps/03-providers-plugin-system.md) |
| Nueva regla de filtrado, calidad o importación | `IDownloadDecisionEngineSpecification`, `ICustomFormatSpecification` o `IImportDecisionEngineSpecification` | [04 - Búsqueda, Decisión, Descarga e Importación](class-maps/04-search-decision-download-import.md) |
| Nuevo endpoint API V3 o pantalla UI | `Radarr.Api.V3/*Controller.cs` + `frontend/src/*` + `en.json` | [05 - API, HTTP y Frontend](class-maps/05-api-http-and-frontend.md) |
