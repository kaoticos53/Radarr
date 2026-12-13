# Changelog

Todos los cambios notables en la infraestructura SDD y futuras funcionalidades del repositorio se documentarán en este archivo.

El formato se basa en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/).

## [Unreleased]

### Added
- Scripts reproducibles `scripts/update-openapi.ps1` (regeneración local de `src/Radarr.Api.V3/openapi.json`) y `scripts/test-postgres.ps1` (validación efímera real en PostgreSQL 17), más `SearchFilterRepositoryFixture` (`[SPEC-0008]`, `[ADR-0007]`).
- Reglas avanzadas (`RequireAllTerms` `AND`/`OR`, listas de exclusión, `LanguageIds`), presets rápidos y exportar/importar JSON (`POST /api/v3/searchfilter/import`) en Search Filters (`[SPEC-0006]`, `[ADR-0005]`).
- Visibilidad de releases ocultas (`X-Radarr-Hidden-Release-Count` + banner en `InteractiveSearch`), endpoint/UI **"Test Filter"** (`POST /api/v3/searchfilter/test`) y conversión directa *"Save as Search Filter"* desde `InteractiveSearch` (`[SPEC-0005]`).
- Script de desarrollo integrado `scripts/dev-run.ps1` para Windows y soporte `SDR` en Search Filters (`[SPEC-0004]`).
- Filtros de búsqueda automáticos persistentes (`SearchFilter`, `SearchFilterEvaluator`, `SearchFilterSpecification`), migración `244_add_search_filters`, API `/api/v3/searchfilter`, parámetro `includeHidden` en `/api/v3/release` y sección **Settings → Search Filters** (`/settings/searchfilters`) (`[SPEC-0003]`, `[ADR-0004]`).

### Changed
- Modularización de `EditSearchFilterModalContent.tsx` en secciones bajo `frontend/src/Settings/SearchFilters/Sections/` + `useSearchFilterDraft.ts` y migración completa de opciones (`/indexer`, `/tag`, `/language`) a `@tanstack/react-query` en `useSearchFilterOptions.ts`, resolviendo `Q-002` (`[SPEC-0007]`, `[ADR-0006]`).
- Caché en memoria con `ICacheManager` en `SearchFilterService`, parseo único `RemoteMovie.MediaAttributes`, detección tipada `IndexerFlags.G_Freeleech`, validación de regex en `SearchFilterController`, `includeHidden` en `ReleaseController.GetRss` y división de términos por salto de línea en `EditSearchFilterModalContent` (`[SPEC-0004]`).
- Preselección opcional de indexadores (`indexerIds`) en `GET /api/v3/release` y `ISearchForReleases.MovieSearch`, extracción de atributos multimedia (`ReleaseMediaAttributesParser`) en `ReleaseResource`, operadores `regex`/`notRegex`, y barra + panel de filtro avanzado en `InteractiveSearch` (`[SPEC-0002]`, `[ADR-0003]`).
- Gobernanza SDD y guía canónica para agentes de IA en [`AGENTS.md`](AGENTS.md) (`[SPEC-0001]`, `[ADR-0001]`).
- Memoria persistente del producto y registro de incógnitas en [`.ai/memory/project.md`](.ai/memory/project.md) y [`.ai/memory/open-questions.md`](.ai/memory/open-questions.md).
- Flujos estandarizados SDD y protocolo de sesiones en [`.ai/workflows/`](.ai/workflows/spec-driven-development.md) y [`.ai/sessions/`](.ai/sessions/INDEX.md).
- Visión general arquitectónica en [`docs/architecture/overview.md`](docs/architecture/overview.md) y 5 mapas de clases verificados en [`docs/architecture/class-maps/`](docs/architecture/class-maps/README.md) (`[ADR-0002]`).
- Plantillas y documentos fundacionales en [`docs/specs/`](docs/specs/0001-baseline-arquitectura-y-gobernanza-sdd.md) y [`docs/architecture/adr/`](docs/architecture/adr/0001-adopcion-sdd-y-gobernanza-ia.md).
