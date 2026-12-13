# ADR-0005: Reglas Avanzadas, Exclusiones e Importación Masiva de Search Filters

| Campo | Valor |
| ----- | ----- |
| **ID** | `ADR-0005` |
| **Título** | Reglas Avanzadas, Exclusiones e Importación Masiva de Search Filters |
| **Estado** | `Aceptado` |
| **Fecha** | 2026-12-13 |
| **Decisores** | Usuario, Antigravity |
| **Specs relacionadas** | [`SPEC-0003`](../../specs/0003-filtros-busqueda-automaticos.md), [`SPEC-0006`](../../specs/0006-reglas-avanzadas-presets-import-export-search-filters.md) |

## 1. Contexto y Problema

Los filtros automáticos de `SPEC-0003` solo permitían listas de inclusión y lógica `OR` sobre `RequiredTerms`, además de identificar idiomas únicamente por nombre (`Languages`). Tampoco existía un mecanismo para compartir, respaldar o reutilizar conjuntos de filtros en JSON.

## 2. Alternativas Consideradas

- **Opción A — Nueva migración SQL con columnas separadas:** Mayor acoplamiento y necesidad de migración dual SQLite/PostgreSQL para cada nuevo criterio.
- **Opción B — Extensión retrocompatible del documento embebido JSON (`SearchFilterCriteria`) + endpoint `/api/v3/searchfilter/import`:** Como `Criteria` ya se almacena serializada en JSON en la tabla `SearchFilters`, las nuevas propiedades (`RequireAllTerms`, listas `Excluded*`, `LanguageIds`) deserializan automáticamente con valores por defecto seguros sin migración SQL destructiva.

## 3. Decisión

Adoptar la **Opción B**:
1. Extender `SearchFilterCriteria` (`IEmbeddedDocument`) y `SearchFilterCriteriaResource` con `RequireAllTerms` (`bool`), `ExcludedResolutions`, `ExcludedSources`, `ExcludedVideoCodecs`, `ExcludedAudioCodecs`, `ExcludedReleaseGroups` y `LanguageIds`.
2. Evaluar idiomas aceptando coincidencia por `LanguageIds` **o** `Languages` (retrocompatibilidad).
3. Exponer `POST /api/v3/searchfilter/import` con política explícita de conflictos (`rename` | `skip` | `overwrite`) y validación por ítem.

## 4. Consecuencias

- **Positivas:** Cero cambios de esquema SQLite/PostgreSQL, retrocompatibilidad total con registros existentes (ej. filtros ya guardados en `radarr.db`), e importación/exportación portable entre instancias.
- **Negativas:** Las búsquedas por criterios siguen evaluándose en memoria sobre la caché de `SearchFilterService` (mitigado por `SPEC-0004`).
