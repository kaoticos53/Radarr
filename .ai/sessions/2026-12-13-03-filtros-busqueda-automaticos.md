# Sesión 2026-12-13-03 — Filtros de búsqueda automáticos (SPEC-0003)

| Campo | Valor |
| ----- | ----- |
| ID | `2026-12-13-03` |
| Fecha | 2026-12-13 |
| Agente / persona | Antigravity |
| Rol aplicado | spec-writer / architect / implementer / test-engineer / docs-keeper |
| Rama / PR | `develop` (cambios listos para probar/commitear) |
| Estado | Cerrada |

## Objetivo

Implementar filtros de búsqueda automáticos persistentes y reutilizables configurados en **Settings → Search Filters**, integrados en el `DecisionEngine` para aplicarse automáticamente en todas las búsquedas de Radarr (búsqueda interactiva, búsqueda automática y RSS Sync) según [`SPEC-0003`](../../docs/specs/0003-filtros-busqueda-automaticos.md).

## Contexto leído

- Specs: [`0003-filtros-busqueda-automaticos.md`](../../docs/specs/0003-filtros-busqueda-automaticos.md)
- ADRs: [`0004-filtros-busqueda-automaticos-search-filters.md`](../../docs/architecture/adr/0004-filtros-busqueda-automaticos-search-filters.md)
- Mapas de clases: [`01-domain-and-datastore.md`](../../docs/architecture/class-maps/01-domain-and-datastore.md), [`04-search-decision-download-import.md`](../../docs/architecture/class-maps/04-search-decision-download-import.md), [`05-api-http-and-frontend.md`](../../docs/architecture/class-maps/05-api-http-and-frontend.md)
- Código / Archivos: `SearchFilterRepository.cs`, `CustomFormatRepository.cs`, `MainDatabase.cs`, `ReleaseController.cs`, `InteractiveSearch.tsx`
- Sesión anterior: [`2026-12-13-02-filtro-avanzado-resultados-indexadores.md`](2026-12-13-02-filtro-avanzado-resultados-indexadores.md)

## Trabajo realizado

- **Dominio y persistencia (`NzbDrone.Core.SearchFilters`):**
  - Creados [`SearchFilterAction.cs`](../../src/NzbDrone.Core/SearchFilters/SearchFilterAction.cs), [`SearchFilterCriteria.cs`](../../src/NzbDrone.Core/SearchFilters/SearchFilterCriteria.cs), [`SearchFilter.cs`](../../src/NzbDrone.Core/SearchFilters/SearchFilter.cs), [`SearchFilterRepository.cs`](../../src/NzbDrone.Core/SearchFilters/SearchFilterRepository.cs) (inyectando `IMainDatabase` para evitar ciclo DryIoc), [`SearchFilterService.cs`](../../src/NzbDrone.Core/SearchFilters/SearchFilterService.cs), [`SearchFilterEvaluationResult.cs`](../../src/NzbDrone.Core/SearchFilters/SearchFilterEvaluationResult.cs) y [`SearchFilterEvaluator.cs`](../../src/NzbDrone.Core/SearchFilters/SearchFilterEvaluator.cs).
  - Creada migración [`244_add_search_filters.cs`](../../src/NzbDrone.Core/Datastore/Migration/244_add_search_filters.cs) y mapeo en [`TableMapping.cs`](../../src/NzbDrone.Core/Datastore/TableMapping.cs).
- **Decision Engine y API V3:**
  - Añadidos `DownloadRejectionReason.SearchFilter` y `SearchFilterHidden` en [`DownloadRejectionReason.cs`](../../src/NzbDrone.Core/DecisionEngine/DownloadRejectionReason.cs) y creada [`SearchFilterSpecification.cs`](../../src/NzbDrone.Core/DecisionEngine/Specifications/SearchFilterSpecification.cs).
  - Creados [`SearchFilterResource.cs`](../../src/Radarr.Api.V3/SearchFilters/SearchFilterResource.cs) y [`SearchFilterController.cs`](../../src/Radarr.Api.V3/SearchFilters/SearchFilterController.cs), y añadido `includeHidden` en [`ReleaseController.cs`](../../src/Radarr.Api.V3/Indexers/ReleaseController.cs).
- **Frontend y localización:**
  - Creada sección [`frontend/src/Settings/SearchFilters/`](../../frontend/src/Settings/SearchFilters/SearchFilterSettingsPage.tsx) (`SearchFilter.ts`, `useSearchFilters.ts`, `SearchFilterCard.*`, `EditSearchFilterModal*`, `SearchFilterSettingsPage.*`), registrada en [`AppRoutes.tsx`](../../frontend/src/App/AppRoutes.tsx), [`Settings.tsx`](../../frontend/src/Settings/Settings.tsx) y [`PageSidebar.tsx`](../../frontend/src/Components/Page/Sidebar/PageSidebar.tsx).
  - Integrado toggle `includeHidden` en [`InteractiveSearchPayload.ts`](../../frontend/src/InteractiveSearch/InteractiveSearchPayload.ts), [`InteractiveSearchAdvancedFilter.tsx`](../../frontend/src/InteractiveSearch/AdvancedFilter/InteractiveSearchAdvancedFilter.tsx) y [`InteractiveSearch.tsx`](../../frontend/src/InteractiveSearch/InteractiveSearch.tsx), más 20 claves nuevas en [`en.json`](../../src/NzbDrone.Core/Localization/Core/en.json).
- **Tests y documentación SDD:**
  - Creadas pruebas [`SearchFilterEvaluatorFixture.cs`](../../src/NzbDrone.Core.Test/SearchFilters/SearchFilterEvaluatorFixture.cs), [`SearchFilterSpecificationFixture.cs`](../../src/NzbDrone.Core.Test/DecisionEngineTests/SearchFilterSpecificationFixture.cs) y [`244_add_search_filtersFixture.cs`](../../src/NzbDrone.Core.Test/Datastore/Migration/244_add_search_filtersFixture.cs).
  - Actualizados mapas `01`, `04`, `05`, `CHANGELOG.md` y [`SPEC-0003`](../../docs/specs/0003-filtros-busqueda-automaticos.md).

## Decisiones

| Decisión | Motivo | Registro |
| -------- | ------ | -------- |
| Modelar `SearchFilter` con acción configurable `Hide` \| `Reject` en `SearchFilterSpecification` y ocultar `SearchFilterHidden` por defecto en `/api/v3/release` | Aplica filtros automáticamente en todas las búsquedas igual que Custom Formats pero permitiendo ocultar o marcar rechazo según el filtro | [`ADR-0004`](../../docs/architecture/adr/0004-filtros-busqueda-automaticos-search-filters.md) |
| Inyectar `IMainDatabase` en `SearchFilterRepository` | Evita dependencia recursiva en DryIoc al resolver `IDatabase` frente a `MainDatabase` en tiempo de ejecución | [`SearchFilterRepository.cs`](../../src/NzbDrone.Core/SearchFilters/SearchFilterRepository.cs) |

## Verificación

| Comando / comprobación | Resultado |
| ---------------------- | --------- |
| `dotnet build src/Radarr.sln --no-restore -c Debug -p:Platform=Windows -v:minimal` | Correcta (`0 Advertencias`, `0 Errores`) |
| `dotnet test _tests/net10.0/Radarr.Core.Test.dll --no-build --filter:"FullyQualifiedName~SearchFilter\|FullyQualifiedName~add_search_filtersFixture\|FullyQualifiedName~ReleaseSearchServiceFixture\|FullyQualifiedName~ReleaseMediaAttributesParserFixture"` | `28/28` superadas (`0` fallos, `0` omitidas) |
| `dotnet test _tests/net10.0/Radarr.Api.Test.dll --no-build --filter:"FullyQualifiedName~ReleaseResourceMapperFixture"` | `1/1` superada |
| `tsc --noEmit --skipLibCheck`, `yarn stylelint-windows`, `yarn build` (Webpack), `yarn lint` | `0` errores, `0` warnings |
| Publicación `Radarr.Console` + servidor vivo en `http://localhost:7878` | Migración `244: add_search_filters` aplicada; `GET /settings/searchfilters` HTTP `200`; `POST`/`GET`/`DELETE /api/v3/searchfilter` CRUD verificado |

## Pendiente y handoff

- **Siguiente acción:** Validar visualmente en navegador `http://localhost:7878/settings/searchfilters` y realizar búsqueda interactiva/automática de prueba; si el usuario da el visto bueno, hacer commit atómico en `develop`.
- **Bloqueos:** Ninguno.
- **Fuera de alcance anotado:** Importación/exportación JSON masiva de `SearchFilters`.

## Riesgos y notas

- Los cambios de `SPEC-0003` quedan sin commitear en el árbol de trabajo para revisión y pruebas manuales del usuario con `Radarr.Console.exe` activo en `http://localhost:7878`.
