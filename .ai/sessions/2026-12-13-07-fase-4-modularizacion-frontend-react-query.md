# Sesión 2026-12-13-07 — Fase 4: Modularización frontend y hooks React Query puros (SPEC-0007)

| Campo | Valor |
| ----- | ----- |
| ID | `2026-12-13-07` |
| Fecha | 2026-12-13 |
| Agente / persona | Antigravity |
| Rol aplicado | architect / implementer / docs-keeper |
| Rama / PR | `develop` (Fase 3 commiteada en `01634b02a`; Fase 4 lista para revisar/commitear) |
| Estado | Cerrada |

## Objetivo

Ejecutar la Fase 4 del plan de mejoras ([`SPEC-0007`](../../docs/specs/0007-modularizacion-frontend-y-react-query-search-filters.md)): dividir `EditSearchFilterModalContent.tsx` en subcomponentes por sección, migrar la carga de indexadores/etiquetas/idiomas a hooks `@tanstack/react-query` puros (`useApiQuery`) y cerrar la pregunta [`Q-002`](../memory/open-questions.md) mediante [`ADR-0006`](../../docs/architecture/adr/0006-estado-react-query-y-modularizacion-frontend-search-filters.md).

## Contexto leído

- Specs: [`0006-reglas-avanzadas-presets-import-export-search-filters.md`](../../docs/specs/0006-reglas-avanzadas-presets-import-export-search-filters.md), [`0007-modularizacion-frontend-y-react-query-search-filters.md`](../../docs/specs/0007-modularizacion-frontend-y-react-query-search-filters.md)
- ADRs: [`0006-estado-react-query-y-modularizacion-frontend-search-filters.md`](../../docs/architecture/adr/0006-estado-react-query-y-modularizacion-frontend-search-filters.md)
- Mapas de clases: [`05-api-http-and-frontend.md`](../../docs/architecture/class-maps/05-api-http-and-frontend.md)
- Memoria: [`open-questions.md`](../memory/open-questions.md)
- Sesión anterior: [`2026-12-13-06-fase-3-reglas-avanzadas-presets-import-export.md`](2026-12-13-06-fase-3-reglas-avanzadas-presets-import-export.md)

## Trabajo realizado

- **Commit de Fase 3:** Commit atómico `01634b02a` en `develop` (`feat(search-filters): add exclusions, AND/OR terms, presets, and JSON import/export (SPEC-0006)`).
- **Hooks y helpers React Query:**
  - Creado [`useSearchFilterOptions.ts`](../../frontend/src/Settings/SearchFilters/useSearchFilterOptions.ts) (`useIndexerOptions`, `useTagOptions`, `useLanguageOptions`) sobre `useApiQuery`.
  - Creado [`useSearchFilterDraft.ts`](../../frontend/src/Settings/SearchFilters/useSearchFilterDraft.ts) para encapsular el estado de edición y callbacks de `EditSearchFilterModalContent`.
  - Extraídos helpers puros `getDetectedAttributeBadges` y `downloadSearchFiltersJson` en [`SearchFilter.ts`](../../frontend/src/Settings/SearchFilters/SearchFilter.ts).
- **Modularización en secciones (`Sections/`):**
  - Creados [`ChipSelector.tsx`](../../frontend/src/Settings/SearchFilters/Sections/ChipSelector.tsx), [`SearchFilterGeneralSection.tsx`](../../frontend/src/Settings/SearchFilters/Sections/SearchFilterGeneralSection.tsx), [`SearchFilterMediaSection.tsx`](../../frontend/src/Settings/SearchFilters/Sections/SearchFilterMediaSection.tsx), [`SearchFilterLimitsSection.tsx`](../../frontend/src/Settings/SearchFilters/Sections/SearchFilterLimitsSection.tsx), [`SearchFilterTermsSection.tsx`](../../frontend/src/Settings/SearchFilters/Sections/SearchFilterTermsSection.tsx), [`SearchFilterScopeSection.tsx`](../../frontend/src/Settings/SearchFilters/Sections/SearchFilterScopeSection.tsx) y [`SearchFilterTesterSection.tsx`](../../frontend/src/Settings/SearchFilters/Sections/SearchFilterTesterSection.tsx).
  - Refactorizado [`EditSearchFilterModalContent.tsx`](../../frontend/src/Settings/SearchFilters/EditSearchFilterModalContent.tsx) (`161` líneas, `0` importaciones Redux).
- **Gobernanza SDD:** Creado [`ADR-0006`](../../docs/architecture/adr/0006-estado-react-query-y-modularizacion-frontend-search-filters.md), cerrada `Q-002` en [`open-questions.md`](../memory/open-questions.md), y actualizados [`SPEC-0007`](../../docs/specs/0007-modularizacion-frontend-y-react-query-search-filters.md), [`05-api-http-and-frontend.md`](../../docs/architecture/class-maps/05-api-http-and-frontend.md) y [`CHANGELOG.md`](../../CHANGELOG.md).

## Decisiones

| Decisión | Motivo | Registro |
| -------- | ------ | -------- |
| Estandarizar TypeScript + `@tanstack/react-query` en vistas nuevas y refactorizaciones, eliminando Redux en `Settings/SearchFilters/` | Resuelve `Q-002` y evita duplicar gestores de caché servidor | [`ADR-0006`](../../docs/architecture/adr/0006-estado-react-query-y-modularizacion-frontend-search-filters.md) |

## Verificación

| Comando / comprobación | Resultado |
| ---------------------- | --------- |
| Búsqueda `react-redux\|Store/Actions` en `frontend/src/Settings/SearchFilters` | `0` coincidencias |
| `yarn lint`, `yarn stylelint-windows`, `tsc --noEmit --skipLibCheck`, `webpack build` | `0` errores, `0` warnings |
| `.\scripts\dev-run.ps1 -SkipBackend -NoStart` | Copia limpia sin anidamiento (`Nested UI\UI exists: False`) |
| Endpoints en vivo (`http://localhost:7878`) | `/api/v3/searchfilter`, `/api/v3/indexer`, `/api/v3/tag`, `/api/v3/language` → HTTP `200` |

## Pendiente y handoff

- **Siguiente acción:** Hacer commit de Fase 4 (`SPEC-0007`) cuando el usuario indique y abordar **Fase 5 (`SPEC-0008` — Regeneración OpenAPI V3 y paridad PostgreSQL / cierre `Q-003`)**.
- **Bloqueos:** Ninguno.
- **Fuera de alcance anotado:** Fase 5 (`SPEC-0008`).

## Riesgos y notas

- Recuerda hacer `Ctrl + F5` en el navegador tras la actualización del bundle UI.
