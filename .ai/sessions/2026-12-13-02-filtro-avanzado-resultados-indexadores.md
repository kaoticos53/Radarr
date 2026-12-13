# Sesión 2026-12-13-02 — Filtro avanzado de resultados de indexadores (Opción B + D)

| Campo | Valor |
| ----- | ----- |
| ID | `2026-12-13-02` |
| Fecha | 2026-12-13 |
| Agente / persona | Antigravity |
| Rol aplicado | spec-writer / architect / implementer / test-engineer / docs-keeper |
| Rama / PR | `develop` (sin commit automático) |
| Estado | Cerrada |

## Objetivo

Implementar bajo SDD la Opción B + D de filtrado avanzado de resultados de indexadores: preselección de indexadores en API V3, extracción de atributos multimedia en `ReleaseResource`, operadores `regex`/`notRegex`, y barra rápida + panel avanzado en `InteractiveSearch`.

## Contexto leído

- Specs: [`SPEC-0001`](../../docs/specs/0001-baseline-arquitectura-y-gobernanza-sdd.md)
- ADRs: [`ADR-0001`](../../docs/architecture/adr/0001-adopcion-sdd-y-gobernanza-ia.md), [`ADR-0002`](../../docs/architecture/adr/0002-arquitectura-modular-radarr-y-persistencia-dual.md)
- Mapas de clases: [`04-search-decision-download-import.md`](../../docs/architecture/class-maps/04-search-decision-download-import.md), [`05-api-http-and-frontend.md`](../../docs/architecture/class-maps/05-api-http-and-frontend.md)
- Código analizado: `ReleaseSearchService.cs`, `SearchCriteriaBase.cs`, `ReleaseController.cs`, `ReleaseControllerBase.cs`, `ReleaseResource.cs`, `ParsedMovieInfo.cs`, `Quality.cs`, `Parser.cs`, `InteractiveSearch.tsx`, `releaseActions.js`, `filterTypes.js`, `filterTypePredicates.js`, `filterBuilderTypes.js`, `en.json`.
- Sesión anterior: [`2026-12-13-01`](2026-12-13-01-analisis-e-inicializacion-sdd.md)

## Trabajo realizado

- SDD y arquitectura:
  - [`docs/architecture/adr/0003-filtrado-avanzado-y-preseleccion-indexadores-release-v3.md`](../../docs/architecture/adr/0003-filtrado-avanzado-y-preseleccion-indexadores-release-v3.md)
  - [`docs/specs/0002-filtro-avanzado-resultados-indexadores.md`](../../docs/specs/0002-filtro-avanzado-resultados-indexadores.md) (`En revisión`)
- Backend (Opción D):
  - [`src/NzbDrone.Core/IndexerSearch/Definitions/SearchCriteriaBase.cs`](../../src/NzbDrone.Core/IndexerSearch/Definitions/SearchCriteriaBase.cs) (`IndexerIds`)
  - [`src/NzbDrone.Core/IndexerSearch/ReleaseSearchService.cs`](../../src/NzbDrone.Core/IndexerSearch/ReleaseSearchService.cs) (sobrecargas `MovieSearch(..., indexerIds)` con intersección respetando `Tags` y habilitación interactiva)
  - [`src/NzbDrone.Core/Parser/Model/ReleaseMediaAttributes.cs`](../../src/NzbDrone.Core/Parser/Model/ReleaseMediaAttributes.cs) y [`src/NzbDrone.Core/Parser/ReleaseMediaAttributesParser.cs`](../../src/NzbDrone.Core/Parser/ReleaseMediaAttributesParser.cs)
  - [`src/Radarr.Api.V3/Indexers/ReleaseResource.cs`](../../src/Radarr.Api.V3/Indexers/ReleaseResource.cs) y [`src/Radarr.Api.V3/Indexers/ReleaseController.cs`](../../src/Radarr.Api.V3/Indexers/ReleaseController.cs)
- Tests NUnit escritos:
  - [`src/NzbDrone.Core.Test/IndexerSearchTests/ReleaseSearchServiceFixture.cs`](../../src/NzbDrone.Core.Test/IndexerSearchTests/ReleaseSearchServiceFixture.cs)
  - [`src/NzbDrone.Core.Test/ParserTests/ReleaseMediaAttributesParserFixture.cs`](../../src/NzbDrone.Core.Test/ParserTests/ReleaseMediaAttributesParserFixture.cs)
  - [`src/NzbDrone.Api.Test/v3/Indexers/ReleaseResourceMapperFixture.cs`](../../src/NzbDrone.Api.Test/v3/Indexers/ReleaseResourceMapperFixture.cs)
- Frontend y localización (Opción B + base Opción A):
  - [`src/NzbDrone.Core/Localization/Core/en.json`](../../src/NzbDrone.Core/Localization/Core/en.json) (26 claves nuevas validadas)
  - [`frontend/src/typings/Release.ts`](../../frontend/src/typings/Release.ts), [`frontend/src/InteractiveSearch/InteractiveSearchPayload.ts`](../../frontend/src/InteractiveSearch/InteractiveSearchPayload.ts)
  - [`frontend/src/Helpers/Props/filterTypes.js`](../../frontend/src/Helpers/Props/filterTypes.js), [`filterTypePredicates.js`](../../frontend/src/Helpers/Props/filterTypePredicates.js), [`filterBuilderTypes.js`](../../frontend/src/Helpers/Props/filterBuilderTypes.js)
  - [`frontend/src/Store/Actions/releaseActions.js`](../../frontend/src/Store/Actions/releaseActions.js)
  - [`frontend/src/InteractiveSearch/AdvancedFilter/releaseAdvancedFilter.ts`](../../frontend/src/InteractiveSearch/AdvancedFilter/releaseAdvancedFilter.ts)
  - [`frontend/src/InteractiveSearch/AdvancedFilter/InteractiveSearchAdvancedFilter.tsx`](../../frontend/src/InteractiveSearch/AdvancedFilter/InteractiveSearchAdvancedFilter.tsx), `.css` y `.css.d.ts`
  - [`frontend/src/InteractiveSearch/InteractiveSearch.tsx`](../../frontend/src/InteractiveSearch/InteractiveSearch.tsx)
- Documentación:
  - Corregida ruta `src/NzbDrone.Core/Localization/Core/en.json` en `AGENTS.md` y `.ai/memory/project.md`; actualizados mapas `04`, `05` y `CHANGELOG.md`.

## Decisiones

| Decisión | Motivo | Registro |
| -------- | ------ | -------- |
| Sobrecargas retrocompatibles en `ISearchForReleases` y parser sin cambios de BD | Evitar migraciones y mantener compatibilidad con API V3 y tests previos | [`ADR-0003`](../../docs/architecture/adr/0003-filtrado-avanzado-y-preseleccion-indexadores-release-v3.md) |
| Extraer subcomponente `FilterChip` con `useCallback` en `InteractiveSearchAdvancedFilter.tsx` | Cumplir regla `react/jsx-no-bind` de `frontend/.eslintrc.js` | N/A |

## Verificación

| Comando / comprobación | Resultado |
| ---------------------- | --------- |
| Compilación / Tests Backend | **En verde:** `dotnet build src/Radarr.sln --no-restore -c Debug -p:Platform=Windows` (**0 advertencias, 0 errores**); `Radarr.Core.Test.dll` (**17/17 superadas** en `ReleaseSearchServiceFixture` y `ReleaseMediaAttributesParserFixture`); `Radarr.Api.Test.dll` (**1/1 superada** en `ReleaseResourceMapperFixture`). Nota: en ejecuciones sin solución (`dotnet run --project`), pasar `-p:SolutionDir=E:\...\src\` para que `Directory.Build.props` resuelva `stylecop.json`. |
| Validación estática C# | Comprobados espacios (sin tabs), fin de línea `\n` y cero espacios finales en los 9 archivos `.cs`. |
| `en.json` y paridad UI | JSON válido (2120 claves); 0 claves faltantes en `translate(...)`; paridad exacta entre `.css`, `.css.d.ts` y `.tsx`. |
| Linters / Build Frontend | **En verde:** `npx --yes yarn@1.22.22 install --frozen-lockfile`, `tsc --noEmit --skipLibCheck`, `yarn lint` (0 errores/warnings), `yarn stylelint-windows` (0 errores/warnings) y `yarn build` (`webpack 5.113.0 compiled successfully`). |

## Pendiente y handoff

- **Siguiente acción:** Probar manualmente la búsqueda interactiva en `http://localhost:7878` y redactar `docs/specs/0003-<slug>.md` para la siguiente mejora (ej. Opción C: DSL de consultas o ordenación multicriterio si se requiere).
- **Bloqueos:** Ninguno.
- **Fuera de alcance anotado:** Opción C (AST booleano `AND/OR/NOT` persistido en BD `CustomFilters`).

## Riesgos y notas

- El backend `dotnet build` inicial generó carpetas vacías `_output` / `_temp` (ignoradas por `.gitignore`); revisar si se desea limpiar con `dotnet clean` o eliminar `_temp`/`_output` antes de compilar en limpio.
