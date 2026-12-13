# ADR-0003: Filtrado Avanzado de Releases y Preselección de Indexadores en API V3

| Campo | Valor |
| ----- | ----- |
| **Fecha** | 2026-12-13 |
| **Estado** | Aceptado |
| **Decisores** | Usuario solicitante + Antigravity |

## Contexto

En la búsqueda interactiva de películas (`InteractiveSearch` + `GET /api/v3/release?movieId={id}`), Radarr consulta todos los indexadores interactivos elegibles y devuelve un listado de `ReleaseResource`. Actualmente:
1. No es posible restringir los indexadores consultados antes de lanzar la búsqueda (`ReleaseSearchService.MovieSearch`).
2. `ReleaseResource` no expone de forma estructurada atributos técnicos clave (códec de vídeo, códec/canales de audio, formatos HDR, ni resolución/fuente directos en primer nivel).
3. El filtrado en cliente depende exclusivamente de abrir `InteractiveSearchFilterModal` (que guarda `CustomFilters` en base de datos) y carece de barra rápida inline, búsqueda regex, facetas dinámicas y rangos numéricos efímeros.

## Decisión

Adoptar una arquitectura híbrida en tres frentes sin cambios de esquema en base de datos:

1. **Preselección de indexadores mediante sobrecargas retrocompatibles (`NzbDrone.Core` + `Radarr.Api.V3`):**
   - Añadir `List<int> IndexerIds` en `SearchCriteriaBase`.
   - Mantener intactas las firmas de 3 parámetros de `ISearchForReleases.MovieSearch` y añadir sobrecargas de 4 parámetros con `IReadOnlyCollection<int> indexerIds`.
   - En `ReleaseSearchService.Dispatch`, aplicar `indexerIds` como **intersección** posterior al filtro de indexadores habilitados para búsqueda interactiva y al filtro por `Tags` de la película.
   - Exponer `[FromQuery] int[] indexerIds = null` en `ReleaseController.GetReleases`.

2. **Extracción determinista de atributos técnicos (`ReleaseMediaAttributesParser`):**
   - Crear el parser puro `ReleaseMediaAttributesParser` (`NzbDrone.Core.Parser`) + modelo `ReleaseMediaAttributes` (`NzbDrone.Core.Parser.Model`) para extraer `VideoCodec`, `AudioCodec`, `AudioChannels` y `HdrFormats` desde `ReleaseInfo.Title`.
   - Añadir campos aditivos en `ReleaseResource` (`Resolution`, `Source`, `VideoCodec`, `AudioCodec`, `AudioChannels`, `HdrFormats`) poblados en `ReleaseResourceMapper.ToResource`.

3. **Filtrado efímero inline + ampliación de `CustomFilters` en Frontend (`frontend/src/InteractiveSearch`):**
   - Introducir un motor puro en TypeScript (`releaseAdvancedFilter.ts`) y el panel colapsable `InteractiveSearchAdvancedFilter.tsx` sobre `InteractiveSearch.tsx`, aplicando el filtro efímero sobre los resultados ya filtrados por `FilterMenu` sin mutar `state.releases.items`.
   - Añadir operadores `regex` / `notRegex` a `filterTypes` / `filterTypePredicates` / `filterBuilderTypes` y ampliar `releaseActions.js` (`filters`, `filterPredicates`, `filterBuilderProps`) para permitir también persistir filtros avanzados como `CustomFilters` en BD usando el esquema existente.

## Consecuencias

### Positivas
- Cero migraciones de base de datos (compatibilidad total con SQLite y PostgreSQL existentes).
- Retrocompatibilidad del 100% con clientes externos de `/api/v3/release` y tests existentes de `ISearchForReleases`.
- Filtrado instantáneo en cliente y posibilidad de reducir latencia/carga de indexadores mediante `indexerIds`.

### Negativas / Compromisos (Trade-offs)
- `ReleaseMediaAttributesParser` depende de heurísticas sobre nombres de releases (puede requerir futuras reglas ante nuevos esquemas de scene/P2P).
- Al guardar un filtro avanzado en `CustomFilters`, solo se persisten las reglas traducibles a `filterBuilderProps` planos (AND).

## Alternativas Consideradas

1. **Cambiar el esquema de `CustomFilters` en BD para guardar un AST complejo:** Descartada por requerir migraciones duales SQLite/PostgreSQL y romper compatibilidad con el formato actual de `CustomFilterController`.
2. **Filtrar todo en backend tras consultar indexadores:** Descartada porque obligaría a repetir peticiones HTTP al cambiar un filtro visual y degradaría la fluidez de `InteractiveSearch`.
