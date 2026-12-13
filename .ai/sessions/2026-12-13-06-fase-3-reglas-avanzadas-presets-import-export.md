# Sesión 2026-12-13-06 — Fase 3: Reglas avanzadas, exclusiones, presets e Import/Export JSON (SPEC-0006)

| Campo | Valor |
| ----- | ----- |
| ID | `2026-12-13-06` |
| Fecha | 2026-12-13 |
| Agente / persona | Antigravity |
| Rol aplicado | spec-writer / architect / implementer / test-engineer / docs-keeper |
| Rama / PR | `develop` (Fase 2 commiteada en `d02258635`; Fase 3 lista para revisar/commitear) |
| Estado | Cerrada |

## Objetivo

Implementar y verificar la Fase 3 del plan de mejoras ([`SPEC-0006`](../../docs/specs/0006-reglas-avanzadas-presets-import-export-search-filters.md)): exclusiones explícitas, lógica `AND`/`OR` para términos requeridos, coincidencia por `LanguageIds`, presets rápidos y exportación/importación JSON de `SearchFilters`.

## Contexto leído

- Specs: [`0005-ux-visibilidad-y-probador-search-filters.md`](../../docs/specs/0005-ux-visibilidad-y-probador-search-filters.md), [`0006-reglas-avanzadas-presets-import-export-search-filters.md`](../../docs/specs/0006-reglas-avanzadas-presets-import-export-search-filters.md)
- ADRs: [`0005-reglas-avanzadas-e-importacion-search-filters.md`](../../docs/architecture/adr/0005-reglas-avanzadas-e-importacion-search-filters.md)
- Mapas de clases: [`04-search-decision-download-import.md`](../../docs/architecture/class-maps/04-search-decision-download-import.md), [`05-api-http-and-frontend.md`](../../docs/architecture/class-maps/05-api-http-and-frontend.md)
- Código / Archivos: `SearchFilterCriteria.cs`, `SearchFilterEvaluator.cs`, `SearchFilterResource.cs`, `SearchFilterController.cs`, `SearchFilterSettingsPage.tsx`, `EditSearchFilterModalContent.tsx`, `SearchFilterCard.tsx`
- Sesión anterior: [`2026-12-13-05-fase-2-ux-probador-search-filters.md`](2026-12-13-05-fase-2-ux-probador-search-filters.md)

## Trabajo realizado

- **Commit de Fase 2:** Commit atómico `d02258635` en `develop` (`feat(search-filters): add hidden count banner, filter tester, and inline conversion (SPEC-0005)`).
- **Dominio y API V3:**
  - Extendidos [`SearchFilterCriteria.cs`](../../src/NzbDrone.Core/SearchFilters/SearchFilterCriteria.cs), [`SearchFilterEvaluator.cs`](../../src/NzbDrone.Core/SearchFilters/SearchFilterEvaluator.cs) y [`SearchFilterResource.cs`](../../src/Radarr.Api.V3/SearchFilters/SearchFilterResource.cs) con `RequireAllTerms`, `ExcludedResolutions`, `ExcludedSources`, `ExcludedVideoCodecs`, `ExcludedAudioCodecs`, `ExcludedReleaseGroups` y `LanguageIds`.
  - Creado [`SearchFilterImportResource.cs`](../../src/Radarr.Api.V3/SearchFilters/SearchFilterImportResource.cs) y añadido `POST /api/v3/searchfilter/import` en [`SearchFilterController.cs`](../../src/Radarr.Api.V3/SearchFilters/SearchFilterController.cs) con modos `rename`, `skip` y `overwrite`.
- **Frontend y localización:**
  - Creado [`searchFilterPresets.ts`](../../frontend/src/Settings/SearchFilters/searchFilterPresets.ts) con 4 plantillas rápidas y [`ImportSearchFiltersModal.tsx`](../../frontend/src/Settings/SearchFilters/ImportSearchFiltersModal.tsx) para importar JSON por archivo o texto.
  - Añadidos botones **Import JSON**, **Export JSON** y **Quick Presets** en [`SearchFilterSettingsPage.tsx`](../../frontend/src/Settings/SearchFilters/SearchFilterSettingsPage.tsx), controles de exclusión y `Require all terms (AND)` en [`EditSearchFilterModalContent.tsx`](../../frontend/src/Settings/SearchFilters/EditSearchFilterModalContent.tsx), y badges en [`SearchFilterCard.tsx`](../../frontend/src/Settings/SearchFilters/SearchFilterCard.tsx).
  - Añadidas 23 claves en [`en.json`](../../src/NzbDrone.Core/Localization/Core/en.json).
- **Tests y Docs:**
  - Ampliados [`SearchFilterEvaluatorFixture.cs`](../../src/NzbDrone.Core.Test/SearchFilters/SearchFilterEvaluatorFixture.cs) y [`SearchFilterControllerFixture.cs`](../../src/NzbDrone.Api.Test/v3/SearchFilters/SearchFilterControllerFixture.cs).
  - Creado [`ADR-0005`](../../docs/architecture/adr/0005-reglas-avanzadas-e-importacion-search-filters.md) y actualizados [`SPEC-0006`](../../docs/specs/0006-reglas-avanzadas-presets-import-export-search-filters.md), mapas `04` y `05`, y [`CHANGELOG.md`](../../CHANGELOG.md).

## Decisiones

| Decisión | Motivo | Registro |
| -------- | ------ | -------- |
| Extender `SearchFilterCriteria` en el documento JSON sin nueva migración SQL | Retrocompatibilidad total con registros existentes en `SearchFilters` | [`ADR-0005`](../../docs/architecture/adr/0005-reglas-avanzadas-e-importacion-search-filters.md) |
| Política configurable `rename` \| `skip` \| `overwrite` en `/import` con validación por ítem | Evita fallos en bloque y protege filtros existentes ante colisiones | [`ADR-0005`](../../docs/architecture/adr/0005-reglas-avanzadas-e-importacion-search-filters.md) |

## Verificación

| Comando / comprobación | Resultado |
| ---------------------- | --------- |
| `yarn lint`, `yarn stylelint-windows`, `tsc --noEmit --skipLibCheck`, `webpack build` | `0` errores, `0` warnings |
| `.\scripts\dev-run.ps1 -NoStart` | `0` advertencias, `0` errores; copia UI limpia (`Nested UI\UI exists: False`) |
| `Radarr.Core.Test.dll` (filtro SearchFilter/MediaAttributes/ReleaseSearchService) | `36/36` superadas |
| `Radarr.Api.Test.dll` (filtro `ReleaseResourceMapperFixture\|SearchFilterControllerFixture\|ReleaseControllerFixture`) | `9/9` superadas |
| Servidor vivo (`http://localhost:7878`) | `POST /api/v3/searchfilter/import` importó filtro con exclusiones y `requireAllTerms`, verificado vía `GET` y limpiado después |

## Pendiente y handoff

- **Siguiente acción:** Hacer commit de Fase 3 (`SPEC-0006`) cuando el usuario confirme y continuar con **Fase 4 (`SPEC-0007` — Refactorización modular de `EditSearchFilterModalContent` y hooks React Query puros para indexadores/tags/idiomas)**.
- **Bloqueos:** Ninguno.
- **Fuera de alcance anotado:** Fases 4–5 del plan (`SPEC-0007..0008`).

## Riesgos y notas

- Recuerda hacer `Ctrl + F5` en el navegador tras la actualización del bundle UI.
