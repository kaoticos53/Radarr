# SPEC-0008: Regeneración OpenAPI V3 y Paridad Real SQLite/PostgreSQL (Fase 5)

| Campo | Valor |
| ----- | ----- |
| **ID** | `SPEC-0008` |
| **Título** | Regeneración OpenAPI V3 y Paridad Real SQLite/PostgreSQL (Fase 5) |
| **Estado** | `Implementada` |
| **Autor** | Antigravity |
| **Fecha de creación** | 2026-12-13 |
| **Última actualización** | 2026-12-13 |

## 1. Contexto y Objetivos

Completar la Fase 5 del plan de mejoras: regenerar el contrato oficial `src/Radarr.Api.V3/openapi.json` con todos los endpoints y DTOs introducidos en `SPEC-0002..0006`, verificar la migración `244_add_search_filters` y el repositorio `SearchFilterRepository` contra una instancia real de PostgreSQL 17 además de SQLite, y cerrar la pregunta abierta [`Q-003`](../../.ai/memory/open-questions.md).

### En Alcance
- `SearchFilterRepositoryFixture` heredando de `DbTest<SearchFilterRepository, SearchFilter>` para validar CRUD completo sobre SQLite y PostgreSQL.
- `scripts/update-openapi.ps1` y regeneración de `src/Radarr.Api.V3/openapi.json`.
- `scripts/test-postgres.ps1` para ejecutar `MigrationTest` y `DbTest` contra un clúster efímero de PostgreSQL 17.
- Documentación de ambos comandos en `AGENTS.md`, cierre de `Q-003` en `.ai/memory/open-questions.md`, actualización de `CHANGELOG.md` y registro de sesión.

### Fuera de Alcance
- Cambios funcionales adicionales en UI o lógica de negocio de `SearchFilters`.

---

## 2. Requisitos

### Requisitos Funcionales
- `RF-001`: `SearchFilterRepositoryFixture` debe validar `Insert`, `Get`, `All`, `Update` y `Delete` sobre `SearchFilter` incluyendo `Criteria` completa (`Resolutions`, `ExcludedSources`, `RequireAllTerms`, `LanguageIds`, `RequiredTerms`, `IgnoredTerms`), `IndexerIds` y `Tags`.
- `RF-002`: `scripts/update-openapi.ps1` debe regenerar `src/Radarr.Api.V3/openapi.json` reflejando `/api/v3/searchfilter`, `/api/v3/searchfilter/{id}`, `/api/v3/searchfilter/test`, `/api/v3/searchfilter/import`, así como `includeHidden` e `indexerIds` en `/api/v3/release` y los nuevos campos de `ReleaseResource`.
- `RF-003`: `scripts/test-postgres.ps1` debe levantar un clúster efímero PostgreSQL 17 en un directorio temporal, ejecutar `244_add_search_filtersFixture` y `SearchFilterRepositoryFixture` vía `Radarr__Postgres__*` y limpiar el proceso/directorio al finalizar.

### Requisitos No Funcionales y Restricciones
- `RNF-001`: Sin warnings ni errores en `dotnet build` (`TreatWarningsAsErrors=true`) ni modificación de bases de datos de usuario existentes.
- `RNF-002`: `openapi.json` válido según JSON Schema / OpenAPI 3 generado por Swashbuckle.

---

## 3. Criterios de Aceptación (Gherkin)

- `CA-001`: **Contrato OpenAPI V3 actualizado**
  - **Dado** la compilación actual de `Radarr.Api.V3`.
  - **Cuando** se ejecuta `.\scripts\update-openapi.ps1`.
  - **Entonces** `src/Radarr.Api.V3/openapi.json` contiene todas las rutas y esquemas de `SearchFilter` y extensiones de `Release`.

- `CA-002`: **Paridad real SQLite y PostgreSQL**
  - **Dado** `244_add_search_filtersFixture` y `SearchFilterRepositoryFixture`.
  - **Cuando** se ejecutan primero contra SQLite y después mediante `.\scripts\test-postgres.ps1` contra PostgreSQL 17.
  - **Entonces** ambas ejecuciones pasan al 100% sin errores de sintaxis SQL ni de serialización JSON.

- `CA-003`: **Cierre de `Q-003`**
  - **Dado** la verificación exitosa en PostgreSQL 17 y el script reproducible.
  - **Cuando** se documenta la regla en `ADR-0007` y `open-questions.md`.
  - **Entonces** `Q-003` pasa a estado cerrada sin incógnitas abiertas pendientes de infraestructura BD.

---

## 4. Trazabilidad Requisito -> Criterio -> Prueba

| Requisito | Criterio de Aceptación | Prueba Automatizada / Verificación |
| --------- | ---------------------- | ---------------------------------- |
| `RF-001`, `RF-003` | `CA-002`, `CA-003` | `SearchFilterRepositoryFixture` + `244_add_search_filtersFixture` en SQLite y PostgreSQL 17 |
| `RF-002`, `RNF-002` | `CA-001` | `.\scripts\update-openapi.ps1` + validación JSON sobre `openapi.json` |

---

## 5. Checklist de Implementación

- [x] `ADR-0007` aceptado y `SPEC-0008` registrada.
- [x] `SearchFilterRepositoryFixture.cs` creado y verificado en SQLite (`37/37` en `Radarr.Core.Test.dll`, `9/9` en `Radarr.Api.Test.dll`).
- [x] `scripts/update-openapi.ps1` creado y `src/Radarr.Api.V3/openapi.json` regenerado (`327.404` bytes con `/api/v3/searchfilter*` y campos de `Release`).
- [x] `scripts/test-postgres.ps1` creado y pruebas `add_search_filtersFixture` + `SearchFilterRepositoryFixture` superadas (`2/2`) contra PostgreSQL 17 real.
- [x] `AGENTS.md`, `Q-003` en `.ai/memory/open-questions.md`, `CHANGELOG.md` y sesión `.ai/sessions/` cerrados.
