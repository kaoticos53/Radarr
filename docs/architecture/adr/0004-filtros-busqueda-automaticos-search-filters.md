# ADR-0004: Filtros de Búsqueda Automáticos Persistentes (Settings → Search Filters)

| Campo | Valor |
| ----- | ----- |
| **Fecha** | 2026-12-13 |
| **Estado** | Aceptado |
| **Decisores** | Usuario solicitante + Antigravity |

## Contexto

Además del filtrado efímero inline de `SPEC-0002`, el usuario requiere filtros de búsqueda **configurados de forma persistente** en la aplicación (al estilo de **Settings → Custom Formats**) que se apliquen **automáticamente** cada vez que Radarr evalúa releases (búsqueda interactiva, búsqueda automática y RSS Sync), de manera que al buscar una película los resultados ya cumplan esos filtros (ocultándolos o rechazándolos según el filtro).

## Decisión

1. **Entidad persistente dual SQLite/PostgreSQL (`SearchFilter`):**
   - Tabla `SearchFilters` creada mediante migración `244_add_search_filters.cs` (`NzbDroneMigrationBase`, `Create.TableForModel("SearchFilters")`) y registrada en `TableMapping.cs`.
   - `SearchFilter` almacena `Name`, `Enabled`, `Action` (`Hide` = 0, `Reject` = 1), `Criteria` (`SearchFilterCriteria : IEmbeddedDocument` serializado como JSON por `EmbeddedDocumentConverter`), `IndexerIds` (`HashSet<int>`) y `Tags` (`HashSet<int>`).

2. **Integración automática en `DecisionEngine`:**
   - Añadir `DownloadRejectionReason.SearchFilter` (modo `Reject`) y `DownloadRejectionReason.SearchFilterHidden` (modo `Hide`).
   - Implementar `SearchFilterSpecification : IDownloadDecisionEngineSpecification`, registrado automáticamente por DryIoc y evaluado por `DownloadDecisionMaker` sin alterar firmas ni constructores de servicios existentes.
   - Si falla al menos un filtro con `Action == Hide`, prevalece `SearchFilterHidden` sobre `SearchFilter`.
   - En `ReleaseController.GetReleases`, filtrar por defecto (`includeHidden = false`) las decisiones que contengan `SearchFilterHidden` para que la búsqueda interactiva devuelva los resultados ya filtrados; si `includeHidden=true`, se incluyen para inspección.

3. **API V3 y Frontend en React + TanStack Query:**
   - Exponer `/api/v3/searchfilter` (`SearchFilterController`) con validación `FluentValidation`.
   - Crear la sección **Settings → Search Filters** (`/settings/searchfilters`) usando TypeScript estricto + `@tanstack/react-query` (`useQuery` / `useMutation`) y componentes nativos de Radarr.

## Consecuencias

### Positivas
- Se aplica de manera uniforme en Interactive Search, Automatic Search y RSS Sync.
- Guardar `SearchFilterCriteria` como `IEmbeddedDocument` permite añadir futuras condiciones sin requerir nuevas migraciones SQL.
- Compatibilidad total con SQLite y PostgreSQL y con todos los tests existentes de `DownloadDecisionMaker`.

### Negativas / Compromisos (Trade-offs)
- `ReleaseController` excluye los resultados con `SearchFilterHidden` antes de paginar/devolver en la API cuando `includeHidden=false`, por lo que verlos requiere activar la opción explícita en Interactive Search (`includeHidden=true`).

## Alternativas Consideradas

1. **Ampliar `CustomFormat` para ocultar resultados:** Descartada porque `CustomFormats` está ligado al puntaje numérico de `QualityProfile` y al renombrado; mezclar ocultado directo rompería el modelo mental de scoring.
2. **Filtrar solo en frontend al abrir el modal:** Descartada porque no aplicaría a búsquedas automáticas ni RSS Sync ni devolvería los resultados ya filtrados desde la API.
