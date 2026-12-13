# SPEC-0005: Visibilidad de Releases Ocultas, Probador Interactivo y Conversión a Search Filter (Fase 2)

| Campo | Valor |
| ----- | ----- |
| **ID** | `SPEC-0005` |
| **Título** | Visibilidad de Releases Ocultas, Probador Interactivo y Conversión a Search Filter (Fase 2) |
| **Estado** | `Implementada` |
| **Autor** | Antigravity |
| **Fecha de creación** | 2026-12-13 |
| **Última actualización** | 2026-12-13 |

## 1. Contexto y Objetivos

Mejorar la transparencia y usabilidad de los filtros automáticos de [`SPEC-0003`](0003-filtros-busqueda-automaticos.md) en la búsqueda interactiva y en la pantalla de configuración: informar cuántas releases fueron ocultadas por filtros `Hide`, ofrecer un probador en tiempo real sobre el borrador del filtro sin necesidad de guardarlo, y permitir convertir filtros inline de Interactive Search (`SPEC-0002`) en Search Filters persistentes en un clic.

### En Alcance
- Cabecera HTTP `X-Radarr-Hidden-Release-Count` en `GET /api/v3/release` (búsqueda de película y RSS) y banner informativo con botón *"Show hidden"* y enlace a `/settings/searchfilters` en `InteractiveSearch`.
- Endpoint `POST /api/v3/searchfilter/test` (`SearchFilterController.Test`) y sección desplegable **"Test Filter"** en `EditSearchFilterModalContent`.
- Conversión directa desde `InteractiveSearchAdvancedFilter` ("Save as Search Filter") abriendo `EditSearchFilterModal` precargado.
- Pruebas unitarias API (`SearchFilterControllerFixture`, `ReleaseControllerFixture`), claves de localización en `en.json` y verificación en vivo.

### Fuera de Alcance
- Lógica `AND`/`OR` avanzada en términos, listas de exclusión e Import/Export JSON (Fase 3 / `SPEC-0006`).
- Refactorización por subcomponentes y hooks React Query puros en `Settings/SearchFilters/` (Fase 4 / `SPEC-0007`).

---

## 2. Requisitos

### Requisitos Funcionales
- `RF-001`: `ReleaseController.GetReleases` (tanto para `movieId` como para RSS) debe emitir la cabecera HTTP `X-Radarr-Hidden-Release-Count` con el número de releases omitidas por `DownloadRejectionReason.SearchFilterHidden` cuando `includeHidden = false` (y `"0"` cuando `includeHidden = true`), preservando el cuerpo JSON `List<ReleaseResource>`.
- `RF-002`: `InteractiveSearch` debe leer `X-Radarr-Hidden-Release-Count` a través de `releaseActions.js` / `ReleasesAppState` y mostrar un banner cuando existan releases ocultas (`hiddenCount > 0` y `!includeHidden`), con acciones para mostrarlas inmediatamente o navegar a `/settings/searchfilters`.
- `RF-003`: `SearchFilterController` debe exponer `POST /api/v3/searchfilter/test` para evaluar un borrador de `SearchFilterResource` frente a un título y metadatos de ejemplo, devolviendo los atributos detectados (`Resolution`, `Source`, `VideoCodec`, `AudioCodec`, `AudioChannels`, `HdrFormats`, `Languages`, `Edition`, `ReleaseGroup`), `Matched`, `EffectiveAction` (`accept` | `reject` | `hide` | `invalid`) y `Reason`. `EditSearchFilterModalContent` debe integrar este probador.
- `RF-004`: `InteractiveSearchAdvancedFilter` e `InteractiveSearch` deben permitir convertir los criterios inline activos (`ReleaseAdvancedFilterState` + indexadores seleccionados) en un borrador `SearchFilter` mediante el modal `EditSearchFilterModal`, re-ejecutando opcionalmente la búsqueda tras guardar.

### Requisitos No Funcionales y Restricciones
- `RNF-001`: Retrocompatibilidad total del cuerpo JSON de `GET /api/v3/release`.
- `RNF-002`: Build `.NET` sin warnings (`TreatWarningsAsErrors=true`) y validadores frontend (`tsc`, `eslint`, `stylelint-windows`, `webpack build`) en verde.

### Reglas de Negocio
- `RN-001`: Si `Filter` en `/api/v3/searchfilter/test` contiene una regex o modificador inválido en `RequiredTerms`/`IgnoredTerms`, el endpoint responde `200 OK` con `Matched = false`, `EffectiveAction = "invalid"` y el mensaje descriptivo sin lanzar excepción `500`.
- `RN-002`: Al convertir desde `InteractiveSearchAdvancedFilter`, `protocol = 'all'` se traduce a `null`, y si `isRegex = true` con `searchText`, se envuelve como `/patrón/i` dentro de `requiredTerms`.

---

## 3. Criterios de Aceptación (Gherkin)

- `CA-001`: **Cabecera y banner de ocultos**
  - **Dado** una búsqueda en `/api/v3/release` con 1 release ocultada por `SearchFilterHidden`.
  - **Cuando** `includeHidden = false` vs `true`.
  - **Entonces** `X-Radarr-Hidden-Release-Count` vale `"1"` y `"0"` respectivamente, y en `InteractiveSearch` se muestra el banner con botón para cargar los ocultos.

- `CA-002`: **Probador interactivo `/api/v3/searchfilter/test`**
  - **Dado** un borrador de filtro 4K HEVC en modo `Hide` y un título de ejemplo `1080p x264`.
  - **Cuando** se envía a `POST /api/v3/searchfilter/test`.
  - **Entonces** devuelve `Matched = false`, `EffectiveAction = "hide"`, el motivo de fallo y los atributos extraídos del título.

- `CA-003`: **Regex inválida en probador**
  - **Dado** un borrador con `RequiredTerms = ["/[broken/i"]`.
  - **Cuando** se evalúa en `POST /api/v3/searchfilter/test`.
  - **Entonces** devuelve `Matched = false` y `EffectiveAction = "invalid"`.

- `CA-004`: **Conversión a Search Filter automático**
  - **Dado** filtros avanzados activos e indexadores seleccionados en Interactive Search.
  - **Cuando** el usuario pulsa *"Save as Search Filter"*.
  - **Entonces** se abre `EditSearchFilterModal` precargado con esos criterios y al guardar se persiste vía `POST /api/v3/searchfilter`.

---

## 4. Trazabilidad Requisito -> Criterio -> Prueba

| Requisito | Criterio de Aceptación | Prueba Automatizada / Verificación |
| --------- | ---------------------- | ---------------------------------- |
| `RF-001` | `CA-001` | `ReleaseControllerFixture` |
| `RF-003`, `RN-001` | `CA-002`, `CA-003` | `SearchFilterControllerFixture` + prueba HTTP en vivo |
| `RF-002`, `RF-004`, `RN-002` | `CA-001`, `CA-004` | `tsc`, `eslint`, `stylelint-windows`, `webpack build` y UI en vivo |

---

## 5. Checklist de Implementación

- [x] `SPEC-0005` registrada.
- [x] Cabecera `X-Radarr-Hidden-Release-Count` en `ReleaseController` (`GetMovieReleases` y `GetRss`).
- [x] `SearchFilterTestResource` y acción `POST /api/v3/searchfilter/test` en `SearchFilterController`.
- [x] Pruebas NUnit actualizadas en `SearchFilterControllerFixture` y `ReleaseControllerFixture` (`8/8` en `Radarr.Api.Test.dll` y `33/33` en `Radarr.Core.Test.dll`).
- [x] Banner de ocultos en `InteractiveSearch` (`ReleasesAppState`, `releaseActions.js`, `InteractiveSearch.tsx`).
- [x] Probador **"Test Filter"** en `EditSearchFilterModalContent` + hooks en `useSearchFilters.ts`.
- [x] Botón **"Save as Search Filter"** en `InteractiveSearchAdvancedFilter` + `convertAdvancedFilterToSearchFilter`.
- [x] Claves `en.json`, build/linters/tests en verde, prueba en vivo de `/api/v3/searchfilter/test` y documentación SDD cerrada.
