# Sesión 2026-12-13-08 — Fase 5: OpenAPI V3 y paridad real SQLite/PostgreSQL (SPEC-0008)

| Campo | Valor |
| ----- | ----- |
| ID | `2026-12-13-08` |
| Fecha | 2026-12-13 |
| Agente / persona | Antigravity |
| Rol aplicado | architect / implementer / test-engineer / docs-keeper |
| Rama / PR | `develop` (Fase 4 commiteada en `5d1f396ca`; Fase 5 lista para revisar/commitear) |
| Estado | Cerrada |

## Objetivo

Completar la Fase 5 ([`SPEC-0008`](../../docs/specs/0008-openapi-y-paridad-postgresql.md)): regenerar `src/Radarr.Api.V3/openapi.json` con los nuevos contratos V3, verificar la migración `244_add_search_filters` y `SearchFilterRepository` contra PostgreSQL 17 además de SQLite, y cerrar [`Q-003`](../memory/open-questions.md).

## Contexto leído

- Specs: [`0007-modularizacion-frontend-y-react-query-search-filters.md`](../../docs/specs/0007-modularizacion-frontend-y-react-query-search-filters.md), [`0008-openapi-y-paridad-postgresql.md`](../../docs/specs/0008-openapi-y-paridad-postgresql.md)
- ADRs: [`0007-validacion-postgresql-y-openapi-local.md`](../../docs/architecture/adr/0007-validacion-postgresql-y-openapi-local.md)
- Código / Archivos: `docs.sh`, `Startup.cs`, `DbTest.cs`, `MigrationTest.cs`, `PostgresDatabase.cs`, `PostgresOptions.cs`
- Sesión anterior: [`2026-12-13-07-fase-4-modularizacion-frontend-react-query.md`](2026-12-13-07-fase-4-modularizacion-frontend-react-query.md)

## Trabajo realizado

- **Commit de Fase 4:** Commit atómico `5d1f396ca` en `develop` (`refactor(search-filters): modularize edit modal and migrate options to React Query (SPEC-0007)`).
- **OpenAPI V3:**
  - Creado [`scripts/update-openapi.ps1`](../../scripts/update-openapi.ps1) para regenerar [`openapi.json`](../../src/Radarr.Api.V3/openapi.json) (`327.404` bytes) sin depender de instalación NuGet online de Swashbuckle CLI.
- **Paridad PostgreSQL 17 y tests DB:**
  - Creado [`SearchFilterRepositoryFixture.cs`](../../src/NzbDrone.Core.Test/SearchFilters/SearchFilterRepositoryFixture.cs) (`DbTest<SearchFilterRepository, SearchFilter>`).
  - Creado [`scripts/test-postgres.ps1`](../../scripts/test-postgres.ps1) que levanta un clúster efímero de PostgreSQL 17 y ejecuta `MigrationTest` + `DbTest` vía `Radarr__Postgres__*`.
- **Gobernanza SDD:** Creado [`ADR-0007`](../../docs/architecture/adr/0007-validacion-postgresql-y-openapi-local.md), cerrada `Q-003` en [`open-questions.md`](../memory/open-questions.md), documentados ambos scripts en [`AGENTS.md`](../../AGENTS.md) y actualizados [`SPEC-0008`](../../docs/specs/0008-openapi-y-paridad-postgresql.md) y [`CHANGELOG.md`](../../CHANGELOG.md).

## Decisiones

| Decisión | Motivo | Registro |
| -------- | ------ | -------- |
| Estandarizar `scripts/test-postgres.ps1` y `scripts/update-openapi.ps1` para verificación local offline | Garantiza paridad PostgreSQL 17 y OpenAPI actualizado sin depender de Docker ni NuGet online | [`ADR-0007`](../../docs/architecture/adr/0007-validacion-postgresql-y-openapi-local.md) |

## Verificación

| Comando / comprobación | Resultado |
| ---------------------- | --------- |
| `.\scripts\dev-run.ps1 -SkipFrontend -NoStart` | `0` advertencias, `0` errores |
| `.\scripts\update-openapi.ps1` + validación JSON | `openapi.json` actualizado (`327.404` bytes), rutas `/api/v3/searchfilter*`, `includeHidden` e `indexerIds` presentes |
| `Radarr.Core.Test.dll` (SQLite, filtro SearchFilter/MediaAttributes/ReleaseSearchService) | `37/37` superadas (`0` errores, `0` omitidas) |
| `Radarr.Api.Test.dll` (filtro `ReleaseResourceMapperFixture\|SearchFilterControllerFixture\|ReleaseControllerFixture`) | `9/9` superadas (`0` errores, `0` omitidas) |
| `.\scripts\test-postgres.ps1` (PostgreSQL 17 efímero, `add_search_filtersFixture` + `SearchFilterRepositoryFixture`) | `2/2` superadas (`0` errores, `0` omitidas) |

## Pendiente y handoff

- **Siguiente acción:** Hacer commit de Fase 5 (`SPEC-0008`) cuando el usuario confirme (plan completo de 5 fases finalizado).
- **Bloqueos:** Ninguno.
- **Fuera de alcance anotado:** Decisión estratégica `Q-001` sobre relación con upstream `Radarr/Radarr`.

## Riesgos y notas

- El clúster PostgreSQL de `scripts/test-postgres.ps1` es efímero (`%TEMP%`) y se detiene y elimina automáticamente tras cada ejecución sin afectar el servicio `postgresql-x64-17` del sistema.
