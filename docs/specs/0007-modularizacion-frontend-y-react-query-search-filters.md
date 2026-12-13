# SPEC-0007: Modularización Frontend y Hooks React Query Puros en Search Filters (Fase 4)

| Campo | Valor |
| ----- | ----- |
| **ID** | `SPEC-0007` |
| **Título** | Modularización Frontend y Hooks React Query Puros en Search Filters (Fase 4) |
| **Estado** | `Implementada` |
| **Autor** | Antigravity |
| **Fecha de creación** | 2026-12-13 |
| **Última actualización** | 2026-12-13 |

## 1. Contexto y Objetivos

Reducir la deuda técnica generada en [`EditSearchFilterModalContent.tsx`](../../frontend/src/Settings/SearchFilters/EditSearchFilterModalContent.tsx) (~1.186 líneas tras las Fases 1–3) y eliminar sus dependencias Redux en favor de `@tanstack/react-query`, resolviendo [`Q-002`](../../.ai/memory/open-questions.md) mediante [`ADR-0006`](../architecture/adr/0006-estado-react-query-y-modularizacion-frontend-search-filters.md).

### En Alcance
- Creación de `useSearchFilterOptions.ts` con `useIndexerOptions`, `useTagOptions` y `useLanguageOptions` sobre `useApiQuery`.
- Extracción de subcomponentes bajo `frontend/src/Settings/SearchFilters/Sections/`: `ChipSelector.tsx`, `SearchFilterGeneralSection.tsx`, `SearchFilterMediaSection.tsx`, `SearchFilterLimitsSection.tsx`, `SearchFilterTermsSection.tsx`, `SearchFilterScopeSection.tsx` y `SearchFilterTesterSection.tsx`.
- Refactorización de `EditSearchFilterModalContent.tsx` sin `react-redux` ni `Store/Actions/*`, manteniendo todos los archivos `.tsx` de `Settings/SearchFilters/` por debajo de ~250 líneas.
- Cierre de `Q-002` en `.ai/memory/open-questions.md`, verificación de linters, `tsc`, Webpack y servidor en vivo.

### Fuera de Alcance
- Cambios en API V3 o backend C#.
- Regeneración OpenAPI V3 y paridad PostgreSQL (Fase 5 / `SPEC-0008`).

---

## 2. Requisitos

### Requisitos Funcionales
- `RF-001`: `useSearchFilterOptions.ts` debe obtener indexadores (`/indexer`), etiquetas (`/tag`) e idiomas (`/language`) usando `useApiQuery` de `@tanstack/react-query`.
- `RF-002`: `EditSearchFilterModalContent.tsx` debe delegar el renderizado y estado local del probador en secciones modulares bajo `Sections/` reutilizando `ChipSelector.tsx`.
- `RF-003`: La carpeta `frontend/src/Settings/SearchFilters/` no debe contener importaciones de `react-redux` ni `Store/Actions/*`.

### Requisitos No Funcionales y Restricciones
- `RNF-001`: Ningún archivo `.tsx` en `frontend/src/Settings/SearchFilters/` debe superar ~250 líneas.
- `RNF-002`: Cero cambios funcionales regresivos respecto a `SPEC-0003..0006`.
- `RNF-003`: `eslint`, `stylelint-windows`, `tsc --noEmit` y `webpack build` en verde sin errores ni warnings.

---

## 3. Criterios de Aceptación (Gherkin)

- `CA-001`: **Cero dependencias Redux en SearchFilters**
  - **Dado** el código fuente en `frontend/src/Settings/SearchFilters/`.
  - **Cuando** se busca `react-redux` o `Store/Actions`.
  - **Entonces** existen `0` coincidencias y las opciones de idiomas/indexadores/tags cargan vía `/api/v3/language`, `/api/v3/indexer` y `/api/v3/tag`.

- `CA-002`: **Límite de tamaño y modularidad**
  - **Dado** todos los componentes `.tsx` en `frontend/src/Settings/SearchFilters/`.
  - **Cuando** se cuenta el número de líneas por archivo.
  - **Entonces** cada archivo tiene menos de 250 líneas y compila sin errores en TypeScript y ESLint.

- `CA-003`: **Paridad funcional en vivo**
  - **Dado** la aplicación ejecutándose en `http://localhost:7878`.
  - **Cuando** se consultan `/api/v3/searchfilter`, `/api/v3/indexer`, `/api/v3/tag` y `/api/v3/language`.
  - **Entonces** todos devuelven HTTP `200` y el bundle frontend compila limpio sin carpetas `UI\UI` anidadas.

---

## 4. Trazabilidad Requisito -> Criterio -> Prueba

| Requisito | Criterio de Aceptación | Verificación |
| --------- | ---------------------- | ------------ |
| `RF-001`, `RF-003` | `CA-001`, `CA-003` | Búsqueda `rg` + verificación HTTP en vivo |
| `RF-002`, `RNF-001..RNF-003` | `CA-002`, `CA-003` | Conteo de líneas + `eslint`, `stylelint-windows`, `tsc`, `webpack build` |

---

## 5. Checklist de Implementación

- [x] `ADR-0006` aceptado, `SPEC-0007` registrada y `Q-002` cerrada en `.ai/memory/open-questions.md`.
- [x] `useSearchFilterOptions.ts` creado con `useIndexerOptions`, `useTagOptions` y `useLanguageOptions`.
- [x] Secciones modulares creadas en `frontend/src/Settings/SearchFilters/Sections/` y hook `useSearchFilterDraft.ts`.
- [x] `EditSearchFilterModalContent.tsx` refactorizado (`161` líneas, `0` dependencias Redux).
- [x] Linters (`eslint`, `stylelint-windows`), `tsc --noEmit`, `.\scripts\dev-run.ps1 -SkipBackend -NoStart`, servidor en vivo (`/searchfilter`, `/indexer`, `/tag`, `/language` HTTP `200`) y cierre de documentación SDD.
