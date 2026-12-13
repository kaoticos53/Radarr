# Mapas de Clases de Radarr

Índice de los mapas estructurales del código fuente. Cada mapa documenta clases, interfaces, relaciones y flujos verificados directamente en el repositorio.

## Catálogo de Mapas

| Mapa | Cobertura principal | Namespaces / Carpetas clave |
| ---- | ------------------- | --------------------------- |
| [01 - Dominio y Datastore](01-domain-and-datastore.md) | Agregados, entidades base, repositorios Dapper, `TableMapping`, TypeHandlers y migraciones SQLite/PostgreSQL | `NzbDrone.Core.Movies`, `NzbDrone.Core.MediaFiles`, `NzbDrone.Core.Profiles`, `NzbDrone.Core.CustomFormats`, `NzbDrone.Core.Datastore` |
| [02 - Mensajería, Comandos y Jobs](02-messaging-and-jobs.md) | Bus de eventos (`EventAggregator`), cola de comandos (`CommandQueueManager`), tareas programadas (`TaskManager`) y difusión SignalR | `NzbDrone.Common.Messaging`, `NzbDrone.Core.Messaging`, `NzbDrone.Core.Jobs`, `NzbDrone.SignalR` |
| [03 - Sistema de Providers (`ThingiProvider`)](03-providers-plugin-system.md) | Arquitectura de plugins configurables y sus 5 familias (`Indexers`, `DownloadClients`, `ImportLists`, `Notifications`, `Metadata`) | `NzbDrone.Core.ThingiProvider`, `Indexers`, `Download`, `ImportLists`, `Notifications`, `Extras.Metadata` |
| [04 - Búsqueda, Decisión, Descarga e Importación](04-search-decision-download-import.md) | Pipeline completo desde RSS/búsqueda y parsing hasta `DownloadDecisionMaker`, `TrackedDownload`, `AggregationService` e `ImportDecisionMaker` | `IndexerSearch`, `Parser`, `DecisionEngine`, `CustomFormats`, `Download`, `MediaFiles.MovieImport` |
| [05 - Host, HTTP, API V3 y Frontend](05-api-http-and-frontend.md) | Arranque (`Bootstrap`/`Startup`), controladores REST, autenticación API Key, inventario de endpoints V3 y arquitectura React/Redux/TanStack Query | `NzbDrone.Host`, `Radarr.Http`, `Radarr.Api.V3`, `frontend/src` |

## Política de Mantenimiento

1. Antes de diseñar una spec que toque entidades, proveedores o flujos de dominio, consulta el mapa correspondiente.
2. Si una spec aprobada e implementada introduce nuevas clases base, interfaces públicas, tablas en `TableMapping.cs`, controladores V3 o cambios de estado en frontend, actualiza el mapa afectado dentro de la misma entrega (DoD).
