# SPEC-0006: Reglas Avanzadas, Exclusiones, Presets e Importar/Exportar JSON (Fase 3)

| Campo | Valor |
| ----- | ----- |
| **ID** | `SPEC-0006` |
| **Título** | Reglas Avanzadas, Exclusiones, Presets e Importar/Exportar JSON (Fase 3) |
| **Estado** | `Implementada` |
| **Autor** | Antigravity |
| **Fecha de creación** | 2026-12-13 |
| **Última actualización** | 2026-12-13 |

## 1. Contexto y Objetivos

Ampliar la expresividad de los filtros automáticos (`SPEC-0003`) permitiendo exclusiones explícitas, lógica `AND`/`OR` para términos requeridos, coincidencia por `LanguageIds`, plantillas rápidas (presets) en UI e importación/exportación portable en formato JSON.

### En Alcance
- Extensión retrocompatible de `SearchFilterCriteria`, `SearchFilterEvaluator` y `SearchFilterResource` con `RequireAllTerms`, `ExcludedResolutions`, `ExcludedSources`, `ExcludedVideoCodecs`, `ExcludedAudioCodecs`, `ExcludedReleaseGroups` y `LanguageIds`.
- Endpoint `POST /api/v3/searchfilter/import` con resolución de conflictos (`rename` | `skip` | `overwrite`) y resumen de resultado (`Imported`, `Updated`, `Skipped`, `Errors`).
- Presets rápidos y botones/modal de Exportar/Importar JSON en `SearchFilterSettingsPage`, controles de exclusión y `Require all terms (AND)` en `EditSearchFilterModalContent`, y badges en `SearchFilterCard`.
- Tests NUnit Core + API, claves en `en.json`, verificación en vivo y cierre SDD.

### Fuera de Alcance
- Modularización de `EditSearchFilterModalContent` por subcomponentes y hooks React Query para indexadores/tags/idiomas (Fase 4 / `SPEC-0007`).
- Regeneración OpenAPI y suite PostgreSQL (Fase 5 / `SPEC-0008`).

---

## 2. Requisitos

### Requisitos Funcionales
- `RF-001`: `SearchFilterCriteria` y `SearchFilterCriteriaResource` deben incorporar `RequireAllTerms` (`bool`), `ExcludedResolutions` (`List<int>`), `ExcludedSources`, `ExcludedVideoCodecs`, `ExcludedAudioCodecs`, `ExcludedReleaseGroups` (`List<string>`) y `LanguageIds` (`List<int>`), inicializados por defecto para preservar retrocompatibilidad JSON.
- `RF-002`: `SearchFilterEvaluator` debe rechazar la release si coincide con cualquiera de los criterios `Excluded*`, combinar `RequiredTerms` con `AND` cuando `RequireAllTerms = true` (y `OR` cuando sea `false`), y aceptar idioma si coincide con `LanguageIds` o con `Languages`.
- `RF-003`: `SearchFilterController` debe exponer `POST /api/v3/searchfilter/import` validando cada filtro entrante y aplicando la estrategia `rename` (por defecto), `skip` u `overwrite` ante colisiones de nombre (insensible a mayúsculas).
- `RF-004`: `SearchFilterSettingsPage` debe incluir sección de **Quick Presets** (4 plantillas editables antes de guardar), botón **Export JSON** (descarga `.json` portable) y botón **Import JSON** con `ImportSearchFiltersModal`.
- `RF-005`: `EditSearchFilterModalContent` debe permitir configurar exclusiones y `RequireAllTerms`; `SearchFilterCard` debe mostrar resumen de exclusiones y modo `AND`.

### Requisitos No Funcionales y Restricciones
- `RNF-001`: Cero cambios destructivos de tabla SQL (`244_add_search_filters` intacta).
- `RNF-002`: Build `.NET` sin warnings (`TreatWarningsAsErrors=true`) y validadores frontend (`tsc`, `eslint`, `stylelint-windows`, `webpack build`) en verde.

### Reglas de Negocio
- `RN-001`: En `Import`, un filtro con nombre vacío, rangos inválidos (`MinSizeGb > MaxSizeGb` o negativos) o regex inválida no detiene el resto del lote: se registra en `Errors` y se contabiliza en `Skipped`.
- `RN-002`: En modo `rename`, las colisiones generan sufijos únicos `<Nombre> (Imported)`, `<Nombre> (Imported 2)`, etc.
- `RN-003`: Las listas de exclusión vacías no excluyen ninguna release.
- `RN-004`: Si tanto `LanguageIds` como `Languages` están poblados, basta con que algún idioma de la release coincida con alguno de ellos.

---

## 3. Criterios de Aceptación (Gherkin)

- `CA-001`: **Lógica `AND` vs `OR` en `RequiredTerms`**
  - **Dado** un filtro con `RequiredTerms = ["REMUX", "Atmos"]` y `RequireAllTerms = true`.
  - **Cuando** se evalúa una release que contiene `"REMUX"` pero no `"Atmos"`.
  - **Entonces** `SearchFilterEvaluator` rechaza la release indicando el término faltante.

- `CA-002`: **Exclusiones técnicas y de grupo**
  - **Dado** un filtro con `ExcludedSources = ["CAM"]`, `ExcludedVideoCodecs = ["XviD"]` o `ExcludedReleaseGroups = ["YTS"]`.
  - **Cuando** una release coincide con alguno de esos atributos excluidos.
  - **Entonces** `SearchFilterEvaluator` devuelve `IsMatch = false`.

- `CA-003`: **Idioma por `LanguageIds`**
  - **Dado** un filtro con `LanguageIds = [Language.Spanish.Id]`.
  - **Cuando** una release tiene idioma `Language.Spanish`.
  - **Entonces** coincide aunque `Languages` esté vacío.

- `CA-004`: **Importación masiva con manejo de conflictos**
  - **Dado** un filtro existente `"Existing Filter"` y un lote enviado a `POST /api/v3/searchfilter/import`.
  - **Cuando** `ConflictResolution` es `"rename"`, `"skip"` u `"overwrite"`.
  - **Entonces** renombra sin sobrescribir, omite o actualiza el registro existente respectivamente, y omite los inválidos registrándolos en `Errors`.

- `CA-005`: **Presets y Export/Import en UI**
  - **Dado** un usuario en `/settings/searchfilters`.
  - **Cuando** pulsa un preset, exporta JSON o importa desde `ImportSearchFiltersModal`.
  - **Entonces** el modal se precarga / descarga el archivo / actualiza la lista tras importar.

---

## 4. Trazabilidad Requisito -> Criterio -> Prueba

| Requisito | Criterio de Aceptación | Prueba Automatizada / Verificación |
| --------- | ---------------------- | ---------------------------------- |
| `RF-001`, `RF-002`, `RN-003`, `RN-004` | `CA-001`, `CA-002`, `CA-003` | `SearchFilterEvaluatorFixture` |
| `RF-003`, `RN-001`, `RN-002` | `CA-004` | `SearchFilterControllerFixture` + prueba HTTP en vivo |
| `RF-004`, `RF-005`, `RNF-002` | `CA-005` | `tsc`, `eslint`, `stylelint-windows`, `webpack build` |

---

## 5. Checklist de Implementación

- [x] `ADR-0005` aceptado y `SPEC-0006` registrada.
- [x] `SearchFilterCriteria`, `SearchFilterEvaluator` y `SearchFilterResource` actualizados.
- [x] `SearchFilterImportResource` y `POST /api/v3/searchfilter/import` en `SearchFilterController`.
- [x] Pruebas NUnit ampliadas en `SearchFilterEvaluatorFixture` (`36/36` en `Radarr.Core.Test.dll`) y `SearchFilterControllerFixture` (`9/9` en `Radarr.Api.Test.dll`).
- [x] `searchFilterPresets.ts`, `ImportSearchFiltersModal.tsx`, `SearchFilterSettingsPage.tsx`, `EditSearchFilterModalContent.tsx`, `SearchFilterCard.tsx` y `en.json` en verde (`lint`, `stylelint-windows`, `tsc`, `webpack build`).
- [x] Verificación en vivo de `POST /api/v3/searchfilter/import` y cierre de documentación SDD.
