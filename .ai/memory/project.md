# Memoria del Proyecto: Radarr

Documento canónico que contiene el contexto estable del producto. Los agentes y desarrolladores deben consultarlo al inicio de cada sesión para no desvirtuar las reglas de negocio ni el alcance.

## 1. Propósito y Alcance

- **Producto:** Radarr
- **Problema central:** Automatizar la gestión de colecciones de películas para usuarios de Usenet y BitTorrent: descubrimiento y seguimiento de películas, monitorización de feeds RSS y búsquedas en indexadores, evaluación de calidad y formatos personalizados, envío a clientes de descarga, seguimiento de descargas fallidas o completadas, importación/renombrado determinista en disco, actualización de metadatos/carátulas y notificación a servidores multimedia.
- **Usuarios / Actores:**
  - **Administrador / Usuario final (Web UI):** Gestiona biblioteca, perfiles, indexadores, clientes de descarga, importación manual y monitorización desde React SPA (`http://localhost:7878`).
  - **Clientes externos / Automatizaciones (API V3):** Aplicaciones externas que consumen `/api/v3/*` autenticadas mediante `X-Api-Key` o parámetro `apikey`.
  - **Sistemas externos integrados:** Indexadores (Torznab, Newznab, trackers), clientes de descarga (SABnzbd, NZBGet, qBittorrent, Deluge, rTorrent, Transmission, uTorrent, etc.), listas de importación (IMDb, TMDb, Trakt, Plex, StevenLu, etc.), fuentes de metadatos (TMDb / Skyhook) y servidores/notificadores (Plex, Kodi, Emby, Discord, Slack, Webhooks, etc.).

## 2. Invariantes y Principios de Negocio

Reglas fundamentales inmutables que aplican transversalmente:
1. **Unicidad de versión por instancia:** Radarr soporta una única edición/archivo principal por película en una instancia (`Movie.MovieFileId`); múltiples resoluciones independientes (ej. 1080p y 4K) requieren instancias separadas.
2. **Disponibilidad antes de búsqueda/descarga automática:** Una película monitorizada solo es elegible según su `MinimumAvailability` (`TBA`, `Announced`, `InCinemas`, `Released`) más el retardo configurado en `DelayProfile` / cálculo en `Movie.IsAvailable(delay)`.
3. **Motor de decisiones determinista:** Toda release candidata pasa por `DownloadDecisionMaker` (`IDownloadDecisionEngineSpecification`), puntuación de `CustomFormat` y priorización en `DownloadDecisionPriorizationService`; toda importación en disco pasa por `ImportDecisionMaker` (`IImportDecisionEngineSpecification`) y `AggregationService`.
4. **Manejo automático de descargas fallidas y blocklist:** Las descargas fallidas se registran en `Blocklist` y disparan re-búsqueda alternativa sin intervención manual.
5. **Persistencia dual SQLite y PostgreSQL:** Todo esquema y consulta en `NzbDrone.Core.Datastore` debe funcionar indistintamente en SQLite y PostgreSQL mediante Dapper + FluentMigrator (`TableMapping.cs` y `NzbDroneMigrationBase`).
6. **Desacoplamiento y estado en tiempo real:** Los cambios de estado en dominio emiten `ModelEvent<T>` / eventos de dominio vía `IEventAggregator`, reflejados hacia la UI mediante `MessageHub` (SignalR).
7. **Fuente única de localización en Git:** `src/NzbDrone.Core/Localization/Core/en.json` es el único archivo de traducción editable en el repositorio; los demás idiomas se sincronizan mediante Weblate.

## 3. Stack Tecnológico

- **Lenguaje y runtime:** C# / .NET 10 (`global.json` SDK `10.0.405`, TFM `net10.0` y `net10.0-windows` para el ejecutable de bandeja Windows).
- **Host, DI y API:** ASP.NET Core (.NET 10), DryIoc `5.4.3` + `DryIoc.Microsoft.DependencyInjection` `6.2.0`, Swashbuckle Swagger/OpenAPI V3 (`10.3.1`), SignalR (`Radarr.SignalR`).
- **Frontend / UI:** React `18.3.1`, TypeScript `5.9.3`, Redux `4.2.1` + `@tanstack/react-query` `5.108.4`, `@microsoft/signalr` `10.0.11`, Webpack `5.113.0`, PostCSS, ESLint `8.57.1`, Stylelint `15.11.0`, Prettier `2.8.8`, Node `24+`.
- **Persistencia / Base de datos:** Dapper `2.1.100`, FluentMigrator `8.0.1`, SQLite (`System.Data.SQLite` `2.0.5` / `SourceGear.sqlite3` `3.55.0`), PostgreSQL (`Npgsql` `10.0.4`), Polly `8.9.1` para reintentos ante `SQLiteErrorCode.Busy`.
- **Validación, Media y Logging:** FluentValidation `9.5.4`, FFMpegCore/FFprobeStatic, SixLabors.ImageSharp `3.1.12`, MonoTorrent `3.0.2`, NLog `5.5.1`, Sentry `5.16.3`.
- **Testing:** NUnit `4.6.1`, NUnit3TestAdapter `6.3.1`, Microsoft.NET.Test.Sdk `18.13.0`, coverlet.collector `10.1.1`.

## 4. Glosario de Términos del Dominio (Ubiquitous Language)

| Término | Definición en el Negocio | Equivalente en Código |
| ------- | ------------------------ | --------------------- |
| Entidad base | Registro persistido con identificador numérico único | `ModelBase` / `Entity<T>` |
| Película | Entrada de la biblioteca del usuario con estado de monitorización y perfil | `Movie` (`NzbDrone.Core.Movies`) |
| Metadatos de película | Ficha descriptiva compartida (TMDb, IMDb, títulos, fechas de estreno, géneros) | `MovieMetadata` (`NzbDrone.Core.Movies`) |
| Archivo de película | Fichero de vídeo importado en disco con calidad, idiomas y MediaInfo | `MovieFile` (`NzbDrone.Core.MediaFiles`) |
| Colección | Saga o franquicia asociada a películas de TMDb | `MovieCollection` (`NzbDrone.Core.Movies.Collections`) |
| Perfil de calidad | Conjunto ordenado de calidades permitidas, corte (`Cutoff`) y puntuación de formatos | `QualityProfile` (`NzbDrone.Core.Profiles.Qualities`) |
| Definición de calidad | Rangos de tamaño min/max/preferred y peso por calidad | `QualityDefinition`, `Quality` (`NzbDrone.Core.Qualities`) |
| Formato personalizado | Regla combinable (regex, resolución, fuente, edición, idioma, tamaño) que otorga puntaje | `CustomFormat`, `ICustomFormatSpecification` (`NzbDrone.Core.CustomFormats`) |
| Perfil de retardo | Política de espera por protocolo (Usenet/Torrent) antes de descargar | `DelayProfile` (`NzbDrone.Core.Profiles.Delay`) |
| Perfil de release | Términos requeridos/ignorados (regex) asociados por tags | `ReleaseProfile` (`NzbDrone.Core.Profiles.Releases`) |
| Indexador | Fuente externa RSS/búsqueda de lanzamientos Usenet o Torrent | `IIndexer`, `IndexerDefinition`, `IndexerBase<TSettings>` |
| Cliente de descarga | Integración con gestor de descargas Usenet o BitTorrent | `IDownloadClient`, `DownloadClientDefinition`, `DownloadClientBase<TSettings>` |
| Lista de importación | Fuente periódica externa que sugiere o añade películas automáticamente | `IImportList`, `ImportListDefinition`, `ImportListBase<TSettings>` |
| Notificador | Canal externo avisado ante grab, descarga, upgrade, borrado o salud | `INotification`, `NotificationDefinition`, `NotificationBase<TSettings>` |
| Proveedor de metadatos | Generador de archivos auxiliares para media servers (NFO, pósters Kodi) | `IMetadata`, `MetadataDefinition`, `MetadataBase<TSettings>` |
| Descarga rastreada | Ítem activo en cliente de descarga correlacionado con una película y estado | `TrackedDownload` (`NzbDrone.Core.Download.TrackedDownloads`) |
| Decisión de descarga | Resultado de evaluar una release candidata contra especificaciones y perfil | `DownloadDecision`, `DownloadDecisionMaker` |
| Decisión de importación | Resultado de evaluar un archivo candidato para moverlo/importarlo a la biblioteca | `ImportDecision`, `ImportDecisionMaker`, `AggregationService` |
| Información parseada | Datos extraídos del nombre de release o archivo (título, año, calidad, idioma, grupo) | `ParsedMovieInfo`, `RemoteMovie`, `LocalMovie` |
| Carpeta raíz | Directorio base configurado donde se almacenan carpetas de películas | `RootFolder` (`NzbDrone.Core.RootFolders`) |
| Lista de bloqueo | Registro de releases rechazadas/fallidas para no volver a descargarlas | `Blocklist` (`NzbDrone.Core.Blocklisting`) |
| Release pendiente | Release retenida temporalmente por `DelayProfile` antes de grabarse | `PendingRelease` (`NzbDrone.Core.Download.Pending`) |
| Comando / Tarea | Trabajo asíncrono encolado o programado periódicamente | `Command`, `CommandQueueManager`, `ScheduledTask`, `TaskManager` |
| Auto-etiquetado | Regla que asigna o quita `Tag` automáticamente según especificaciones de película | `AutoTag` (`NzbDrone.Core.AutoTagging`) |
