# Sesión 2026-12-13-05 — Fase 2: Visibilidad, probador interactivo y conversión de Search Filters (SPEC-0005)

| Campo | Valor |
| ----- | ----- |
| ID | `2026-12-13-05` |
| Fecha | 2026-12-13 |
| Agente / persona | Antigravity |
| Rol aplicado | spec-writer / architect / implementer / test-engineer / docs-keeper |
| Rama / PR | `develop` (Fase 1 commiteada en `8869c39aa`; Fase 2 lista para revisar/commitear) |
| Estado | Cerrada |

## Objetivo

Ejecutar la Fase 2 del plan de mejoras ([`SPEC-0005`](../../docs/specs/0005-ux-visibilidad-y-probador-search-filters.md)): exponer el recuento de releases ocultas mediante cabecera HTTP y banner en Interactive Search, crear el probador en vivo `POST /api/v3/searchfilter/test` integrado en el modal de edición, y permitir guardar filtros inline como Search Filters persistentes.

## Contexto leído

- Specs: [`0004-endurecimiento-rendimiento-search-filters.md`](../../docs/specs/0004-endurecimiento-rendimiento-search-filters.md), [`0005-ux-visibilidad-y-probador-search-filters.md`](../../docs/specs/0005-ux-visibilidad-y-probador-search-filters.md)
- Mapas de clases: [`05-api-http-and-frontend.md`](../../docs/architecture/class-maps/05-api-http-and-frontend.md)
- Código / Archivos: `ReleaseController.cs`, `SearchFilterController.cs`, `releaseActions.js`, `ReleasesAppState.ts`, `InteractiveSearch.tsx`, `InteractiveSearchAdvancedFilter.tsx`, `releaseAdvancedFilter.ts`, `EditSearchFilterModalContent.tsx`
- Sesión anterior: [`2026-12-13-04-fase-1-endurecimiento-search-filters.md`](2026-12-13-04-fase-1-endurecimiento-search-filters.md)

## Trabajo realizado

- **Commit de Fase 1:** Commit atómico `8869c39aa` en `develop` (`perf(search-filters): cache search filters, harden validation, and add dev-run script (SPEC-0004)`).
- **Backend API V3:**
  - Emitida cabecera `X-Radarr-Hidden-Release-Count` en [`ReleaseController.cs`](../../src/Radarr.Api.V3/Indexers/ReleaseController.cs) (`GetMovieReleases` y `GetRss`) preservando el contrato JSON `List<ReleaseResource>`.
  - Creado [`SearchFilterTestResource.cs`](../../src/Radarr.Api.V3/SearchFilters/SearchFilterTestResource.cs) y añadida la acción `[HttpPost("test")]` en [`SearchFilterController.cs`](../../src/Radarr.Api.V3/SearchFilters/SearchFilterController.cs).
- **Frontend:**
  - Capturada la cabecera `X-Radarr-Hidden-Release-Count` en [`releaseActions.js`](../../frontend/src/Store/Actions/releaseActions.js) y [`ReleasesAppState.ts`](../../frontend/src/App/State/ReleasesAppState.ts), mostrando banner informativo con acción rápida y enlace a `/settings/searchfilters` en [`InteractiveSearch.tsx`](../../frontend/src/InteractiveSearch/InteractiveSearch.tsx).
  - Añadido `useTestSearchFilter` en [`useSearchFilters.ts`](../../frontend/src/Settings/SearchFilters/useSearchFilters.ts) y panel desplegable **"Test Filter"** en [`EditSearchFilterModalContent.tsx`](../../frontend/src/Settings/SearchFilters/EditSearchFilterModalContent.tsx).
  - Añadida conversión `convertAdvancedFilterToSearchFilter` en [`releaseAdvancedFilter.ts`](../../frontend/src/InteractiveSearch/AdvancedFilter/releaseAdvancedFilter.ts) y botón **"Save as Search Filter"** en [`InteractiveSearchAdvancedFilter.tsx`](../../frontend/src/InteractiveSearch/AdvancedFilter/InteractiveSearchAdvancedFilter.tsx) + modal en [`InteractiveSearch.tsx`](../../frontend/src/InteractiveSearch/InteractiveSearch.tsx).
  - Añadidas 14 claves en [`en.json`](../../src/NzbDrone.Core/Localization/Core/en.json).
- **Tests y Docs:**
  - Ampliados [`SearchFilterControllerFixture.cs`](../../src/NzbDrone.Api.Test/v3/SearchFilters/SearchFilterControllerFixture.cs) y [`ReleaseControllerFixture.cs`](../../src/NzbDrone.Api.Test/v3/Indexers/ReleaseControllerFixture.cs).
  - Actualizados [`SPEC-0005`](../../docs/specs/0005-ux-visibilidad-y-probador-search-filters.md), mapa [`05-api-http-and-frontend.md`](../../docs/architecture/class-maps/05-api-http-and-frontend.md) y [`CHANGELOG.md`](../../CHANGELOG.md).

## Decisiones

| Decisión | Motivo | Registro |
| -------- | ------ | -------- |
| Exponer el contador de ocultas vía cabecera HTTP `X-Radarr-Hidden-Release-Count` | Mantiene el cuerpo JSON `List<ReleaseResource>` 100% compatible con clientes existentes | [`SPEC-0005`](../../docs/specs/0005-ux-visibilidad-y-probador-search-filters.md) |
| Devolver `200 OK` con `EffectiveAction = "invalid"` en `/test` si hay regex inválida | Permite mostrar el diagnóstico claro dentro del probador en UI sin errores `500` | [`SPEC-0005`](../../docs/specs/0005-ux-visibilidad-y-probador-search-filters.md) |

## Verificación

| Comando / comprobación | Resultado |
| ---------------------- | --------- |
| `yarn lint`, `yarn stylelint-windows`, `tsc --noEmit --skipLibCheck`, `webpack build` | `0` errores, `0` warnings |
| `.\scripts\dev-run.ps1 -SkipFrontend -NoStart` + build `Radarr.Api.Test` | `0` advertencias, `0` errores; copia UI limpia (`Nested UI\UI exists: False`) |
| `Radarr.Core.Test.dll` (filtro SearchFilter/MediaAttributes/ReleaseSearchService) | `33/33` superadas |
| `Radarr.Api.Test.dll` (filtro `ReleaseResourceMapperFixture\|SearchFilterControllerFixture\|ReleaseControllerFixture`) | `8/8` superadas |
| Servidor vivo (`http://localhost:7878`) | `GET /api/v3/searchfilter` HTTP `200`; `POST /api/v3/searchfilter/test` verificado para casos `accept` (`2160`, `HEVC`, `Dolby Vision`) y `hide` |

## Pendiente y handoff

- **Siguiente acción:** Probar visualmente el probador **"Test Filter"**, el banner de ocultas y *"Save as Search Filter"* en `http://localhost:7878`, commitear Fase 2 cuando el usuario indique y continuar con **Fase 3 (`SPEC-0006` — Reglas avanzadas `AND`/`OR`, exclusiones, presets e Import/Export JSON)**.
- **Bloqueos:** Ninguno.
- **Fuera de alcance anotado:** Fases 3–5 del plan (`SPEC-0006..0008`).

## Riesgos y notas

- Recuerda hacer `Ctrl + F5` en el navegador tras cada actualización del bundle UI.
