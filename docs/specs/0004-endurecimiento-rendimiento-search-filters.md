# SPEC-0004: Endurecimiento, Rendimiento y DX de Search Filters (Fase 1)

| Campo | Valor |
| ----- | ----- |
| **ID** | `SPEC-0004` |
| **Título** | Endurecimiento, Rendimiento y DX de Search Filters (Fase 1) |
| **Estado** | `Implementada` |
| **Autor** | Antigravity |
| **Fecha de creación** | 2026-12-13 |
| **Última actualización** | 2026-12-13 |

## 1. Contexto y Objetivos

Optimizar el rendimiento de la evaluación automática de filtros de búsqueda introducida en [`SPEC-0003`](0003-filtros-busqueda-automaticos.md), corregir fallos latentes de validación/detección y mejorar el flujo de compilación y prueba local en Windows.

### En Alcance
- Cacheo en memoria de `SearchFilter` en `SearchFilterService` mediante `ICacheManager`, con invalidación en escritura (`Insert`, `Update`, `Delete`).
- Cacheo por instancia de `ReleaseMediaAttributes` en `RemoteMovie.MediaAttributes` para evitar parsear múltiples veces el mismo título entre `SearchFilterEvaluator` y `ReleaseResourceMapper`.
- Detección tipada de Freeleech mediante `IndexerFlags.G_Freeleech` y soporte de `"SDR"` en `HdrFormats`.
- Validación de expresiones regulares `/patrón/modificadores` en `SearchFilterController`, soporte de `includeHidden` en `ReleaseController.GetRss` y corrección de separación de términos únicamente por saltos de línea en `EditSearchFilterModalContent`.
- Ampliación de pruebas unitarias NUnit (`SearchFilterServiceFixture`, `SearchFilterEvaluatorFixture`, `SearchFilterControllerFixture`, `ReleaseControllerFixture`).
- Script de desarrollo local `scripts/dev-run.ps1` para compilar, sincronizar `_output\*\UI` sin anidamiento y reiniciar `Radarr.Console.exe`.

### Fuera de Alcance
- Banner contador de ocultos y probador `/api/v3/searchfilter/test` (Fase 2 / `SPEC-0005`).
- Presets e importación/exportación JSON (Fase 3 / `SPEC-0006`).
- Modularización de `EditSearchFilterModalContent` a React Query puro (Fase 4 / `SPEC-0007`).

---

## 2. Requisitos

### Requisitos Funcionales
- `RF-001`: `SearchFilterService` debe cachear todos los filtros mediante `ICacheManager` e invalidar la caché en `Insert`, `Update` y `Delete` para evitar lecturas repetidas a base de datos durante `DecisionEngine`.
- `RF-002`: `RemoteMovie` debe exponer `MediaAttributes` (`ReleaseMediaAttributes`) calculado bajo demanda una única vez por título y reutilizado por `SearchFilterEvaluator` y `ReleaseResourceMapper`.
- `RF-003`: `SearchFilterEvaluator` debe evaluar `FreeleechOnly` usando la bandera tipada `IndexerFlags.G_Freeleech` (máscara de bits) y aceptar `HdrFormats` con `"SDR"` cuando la release no contenga formatos HDR.
- `RF-004`: `SearchFilterController` debe validar cada término de `RequiredTerms` e `IgnoredTerms` con `PerlRegexFactory.TryCreateRegex` devolviendo error `400 Bad Request` ante sintaxis o modificadores inválidos; `ReleaseController.GetRss` debe respetar `includeHidden`.
- `RF-005`: El modal `EditSearchFilterModalContent` debe dividir `RequiredTerms` e `IgnoredTerms` solo por saltos de línea (`/\r?\n/`) para preservar comas dentro de regex, y `HDR_FORMAT_OPTIONS` debe incluir `'SDR'`.
- `RF-006`: El repositorio debe contar con `scripts/dev-run.ps1` para compilar frontend/backend, copiar limpiamente `_output\UI\*` a los destinos de ejecución y lanzar `Radarr.Console.exe -nobrowser`.

### Requisitos No Funcionales y Restricciones
- `RNF-001`: Sin cambios destructivos de esquema BD ni ruptura del contrato JSON de `ReleaseResource`.
- `RNF-002`: Build `.NET` con `TreatWarningsAsErrors=true` (0 advertencias), `tsc`/`eslint`/`stylelint`/`webpack` en verde.
- `RNF-003`: Cobertura NUnit ≥80% sobre los nuevos componentes y cambios.

### Reglas de Negocio
- `RN-001`: `FreeleechOnly = true` exige `IndexerFlags.G_Freeleech` completo; banderas parciales (`G_Freeleech25`, `G_Freeleech75`, `G_Halfleech`) no se consideran 100% Freeleech.
- `RN-002`: `"SDR"` en `HdrFormats` coincide únicamente cuando `ReleaseMediaAttributes.HdrFormats` está vacío (sin modificar los valores devueltos por `ReleaseMediaAttributesParser.Parse`).
- `RN-003`: En los campos de términos, cada línea representa un término o expresión `/regex/flags`; una coma dentro de `{1,2}` no divide la expresión.

---

## 3. Criterios de Aceptación (Gherkin)

- `CA-001`: **Caché de SearchFilterService**
  - **Dado** múltiples llamadas consecutivas a `All()` y `EnabledFor(...)`.
  - **Cuando** no hay escrituras intermedias.
  - **Entonces** `ISearchFilterRepository.All()` se consulta una única vez y se invalida al invocar `Insert`, `Update` o `Delete`.

- `CA-002`: **Parseo único en RemoteMovie**
  - **Dado** un `RemoteMovie` evaluado por `SearchFilterEvaluator` y mapeado en `ReleaseResourceMapper`.
  - **Cuando** ambos acceden a `MediaAttributes`.
  - **Entonces** comparten el resultado cacheado correspondiente al `Release.Title`.

- `CA-003`: **Freeleech tipado y filtro SDR**
  - **Dado** un filtro con `FreeleechOnly = true` y otro con `HdrFormats = ["SDR"]`.
  - **Cuando** se evalúan releases con `G_Halfleech` vs `G_Freeleech`, y con `HDR10` vs sin etiquetas HDR.
  - **Entonces** solo pasan `G_Freeleech` y la release sin HDR respectivamente.

- `CA-004`: **Validación de Regex y comas en términos**
  - **Dado** una petición API con `RequiredTerms = ["/[invalida/i"]` o un usuario escribiendo `/x26[45]{1,2}/i` en el modal.
  - **Cuando** se valida el filtro en API o se guarda en UI.
  - **Entonces** la API rechaza la regex inválida con `400` y la UI conserva `/x26[45]{1,2}/i` en un único elemento sin partirlo por la coma.

- `CA-005`: **Consistencia `includeHidden` en RSS**
  - **Dado** un filtro `Hide` activo y una búsqueda RSS vía `GET /api/v3/release` (`movieId = null`).
  - **Cuando** `includeHidden = false` vs `true`.
  - **Entonces** las releases con `SearchFilterHidden` se omiten por defecto y se muestran solo si `includeHidden = true`.

- `CA-006`: **Flujo local automatizado `scripts/dev-run.ps1`**
  - **Dado** cambios en frontend o backend.
  - **Cuando** se ejecuta `.\scripts\dev-run.ps1`.
  - **Entonces** se detiene `Radarr.Console`, compila, limpia y reemplaza `_output\*\UI` sin crear carpetas `UI\UI` anidadas y valida compilación limpia.

---

## 4. Trazabilidad Requisito -> Criterio -> Prueba

| Requisito | Criterio de Aceptación | Prueba Automatizada / Verificación |
| --------- | ---------------------- | ---------------------------------- |
| `RF-001` | `CA-001` | `SearchFilterServiceFixture` |
| `RF-002`, `RF-003`, `RN-001`, `RN-002` | `CA-002`, `CA-003` | `SearchFilterEvaluatorFixture`, `ReleaseResourceMapperFixture` |
| `RF-004`, `RF-005`, `RN-003` | `CA-004`, `CA-005` | `SearchFilterControllerFixture`, `ReleaseControllerFixture`, `tsc`, `eslint`, `webpack build` y prueba HTTP en vivo |
| `RF-006` | `CA-006` | Ejecución real de `.\scripts\dev-run.ps1 -NoStart` |

---

## 5. Checklist de Implementación

- [x] `SPEC-0004` registrada.
- [x] `RemoteMovie.MediaAttributes` + reutilización en `ReleaseResourceMapper` y `SearchFilterEvaluator`.
- [x] Caché `ICacheManager` en `SearchFilterService`.
- [x] `IndexerFlags.G_Freeleech` + soporte `SDR` en `SearchFilterEvaluator` y `SearchFilter.ts`.
- [x] Validación regex en `SearchFilterController` + `includeHidden` en `ReleaseController.GetRss` + fix `parseTermsText` en `EditSearchFilterModalContent.tsx`.
- [x] Tests NUnit (`SearchFilterServiceFixture`, `SearchFilterEvaluatorFixture`, `SearchFilterControllerFixture`, `ReleaseControllerFixture`) en verde (`33/33` en `Radarr.Core.Test.dll` y `6/6` en `Radarr.Api.Test.dll`).
- [x] Script `scripts/dev-run.ps1` + actualización de `AGENTS.md`, mapas de clases, `CHANGELOG.md` y sesión `.ai/sessions/`.
