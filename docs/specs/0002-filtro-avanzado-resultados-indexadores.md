# SPEC-0002: Filtro Avanzado de Resultados de Indexadores y Preselección de Indexadores

| Campo | Valor |
| ----- | ----- |
| **ID** | `SPEC-0002` |
| **Título** | Filtro Avanzado de Resultados de Indexadores y Preselección de Indexadores |
| **Estado** | `Implementada` |
| **Autor** | Antigravity |
| **Fecha de creación** | 2026-12-13 |
| **Última actualización** | 2026-12-13 |

## 1. Contexto y Objetivos

Al realizar una búsqueda interactiva de una película en Radarr, los indexadores pueden devolver decenas o cientos de releases. Los usuarios necesitan poder:
1. Preseleccionar qué indexadores consultar antes de lanzar (o relanzar) la búsqueda interactiva (`Opción D`).
2. Contar con atributos técnicos estructurados en la respuesta V3 (resolución, fuente, códec de vídeo, códec/canales de audio y formatos HDR) sin tener que deducirlos manualmente de cada título (`Opción D`).
3. Filtrar los resultados directamente desde una barra rápida y un panel avanzado inline con búsqueda texto/regex, facetas dinámicas y rangos min/max, manteniendo la opción de guardar combinaciones frecuentes como `CustomFilter` (`Opción B`).

### En Alcance
- Parámetro opcional `indexerIds` en `GET /api/v3/release` y sobrecargas en `ISearchForReleases` / `ReleaseSearchService`.
- Parser `ReleaseMediaAttributesParser` y campos técnicos en `ReleaseResource`.
- Operadores `regex` y `notRegex` en `Helpers/Props/filterTypes` + ampliación de `releaseActions.js`.
- Barra rápida y panel avanzado colapsable en `InteractiveSearch` (`InteractiveSearchAdvancedFilter.tsx` + `releaseAdvancedFilter.ts`).
- Cadenas localizadas en `src/NzbDrone.Core/Localization/Core/en.json` y pruebas unitarias NUnit.

### Fuera de Alcance
- Cambios en el esquema de base de datos (`TableMapping` / migraciones).
- Árboles booleanos arbitrarios `(A OR B) AND NOT C` persistidos en `CustomFilters` (Opción C).
- Modificación de la búsqueda automática programada (`MoviesSearchCommand` / `RssSyncCommand`).

---

## 2. Requisitos

### Requisitos Funcionales
- `RF-001`: `GET /api/v3/release` debe aceptar opcionalmente `[FromQuery] int[] indexerIds` y delegarlo a `ISearchForReleases.MovieSearch(movieId, true, true, indexerIds)` para consultar únicamente los indexadores solicitados cuando la lista no está vacía.
- `RF-002`: `ReleaseMediaAttributesParser.Parse(string releaseTitle)` debe extraer `VideoCodec`, `AudioCodec`, `AudioChannels` y `HdrFormats`, y `ReleaseResourceMapper.ToResource` debe poblar `Resolution`, `Source`, `VideoCodec`, `AudioCodec`, `AudioChannels` y `HdrFormats` en `ReleaseResource`.
- `RF-003`: El sistema de filtros cliente debe incorporar los operadores `regex` y `notRegex` (con manejo seguro ante expresiones inválidas) y ampliar `releaseActions.js` con presets (`all`, `approved`, `freeleech`) y propiedades (`approved`, `customFormats`, `indexerFlags`, `releaseGroup`, `edition`, `rejections`, `resolution`, `source`, `videoCodec`, `audioCodec`, `hdrFormats`).
- `RF-004`: `InteractiveSearch` debe mostrar una barra rápida inline con búsqueda por texto/regex (sobre título, grupo y edición), toggles rápidos (*Approved Only*, *Freeleech Only*), selector de protocolo (`All`/`Usenet`/`Torrent`), contador `Showing X of Y releases` y botón *Clear Filters*.
- `RF-005`: `InteractiveSearch` debe incluir un panel avanzado colapsable con facetas dinámicas generadas desde las releases cargadas: resolución, fuente, códec vídeo, códec audio, HDR, idiomas, indexadores, flags, incluir/excluir Custom Formats, grupo de release, edición, ocultar fallidos previos y rangos numéricos (tamaño min/max en GB, seeders mínimos, edad máxima en días y puntaje mínimo de Custom Formats).
- `RF-006`: El panel avanzado debe permitir seleccionar indexadores interactivos configurados y lanzar una nueva búsqueda filtrada en origen mediante el botón *Search Selected*.
- `RF-007`: El usuario debe poder guardar el filtro avanzado activo como `CustomFilter` persistente (`type: 'releases'`) desde la barra de filtro.

### Requisitos No Funcionales y Restricciones
- `RNF-001`: Retrocompatibilidad total con llamadas sin `indexerIds` y consumidores existentes de `/api/v3/release`.
- `RNF-002`: El filtrado en cliente debe ser puro e inmutable (sin mutar `state.releases.items`).
- `RNF-003`: Compilación .NET limpia sin warnings (`TreatWarningsAsErrors=true`, StyleCop) y TypeScript estricto (`strict: true`).
- `RNF-004`: Cobertura ≥80% mediante pruebas unitarias NUnit sobre la nueva lógica de backend (`ReleaseSearchService`, `ReleaseMediaAttributesParser`, `ReleaseResourceMapper`).

### Reglas de Negocio
- `RN-001`: `indexerIds` solo puede **restringir** el subconjunto de indexadores que ya están habilitados para búsqueda interactiva (`InteractiveSearchEnabled`) y son compatibles con las etiquetas (`Tags`) de la película; nunca puede forzar la consulta a un indexador deshabilitado o excluido por tags.
- `RN-002`: Si el usuario introduce una expresión regular sintácticamente inválida en la barra rápida, la UI debe indicarlo visualmente sin lanzar excepciones no controladas ni romper el listado.
- `RN-003`: La detección de `Dolby Vision` (`DV` / `DoVi`) no debe activarse por falsos positivos como `DVD`, `DVDRip` o `DVDSCR`.

---

## 3. Criterios de Aceptación (Gherkin)

- `CA-001`: **Preselección de indexadores válidos en búsqueda interactiva**
  - **Dado** dos indexadores habilitados para búsqueda interactiva (IDs `1` y `2`) compatibles con la película.
  - **Cuando** se invoca `MovieSearch(movie, true, true, new[] { 2 })` o `GET /api/v3/release?movieId=10&indexerIds=2`.
  - **Entonces** solo se consulta el indexador `2` y no se invoca `Fetch` sobre el indexador `1`.

- `CA-002`: **Respeto de tags e indexadores deshabilitados al recibir `indexerIds`**
  - **Dado** un indexador con tag `99` y una película sin tags.
  - **Cuando** se solicita `MovieSearch(movie, true, true, new[] { indexerId })`.
  - **Entonces** el indexador queda excluido por las reglas de tags (`RN-001`) y no se realiza ninguna consulta sobre él.

- `CA-003`: **Extracción de atributos técnicos multimedia sin falsos positivos**
  - **Dado** un título `Dune.Part.Two.2024.2160p.UHD.BluRay.REMUX.DV.HDR10+.HEVC.TrueHD.7.1.Atmos-FraMeSToR`.
  - **Cuando** `ReleaseMediaAttributesParser.Parse` procesa el título.
  - **Entonces** devuelve `VideoCodec = "HEVC"`, `AudioCodec = "TrueHD Atmos"`, `AudioChannels = "7.1"` y `HdrFormats = ["Dolby Vision", "HDR10+"]`.
  - **Y dado** `Movie.2005.DVDRip.XviD.AC3.5.1-GRP`, `HdrFormats` queda vacío (`[]`).

- `CA-004`: **Mapeo en `ReleaseResource`**
  - **Dado** un `DownloadDecision` con `Quality = Remux2160p` y título con atributos técnicos.
  - **Cuando** se ejecuta `decision.ToResource()`.
  - **Entonces** `Resolution = 2160`, `Source = "BLURAY"`, `VideoCodec`, `AudioCodec`, `AudioChannels` y `HdrFormats` quedan poblados en el recurso JSON.

- `CA-005`: **Filtrado rápido inline con texto y regex**
  - **Dado** un listado de releases en `InteractiveSearch`.
  - **Cuando** el usuario escribe texto o activa el modo Regex e introduce un patrón válido.
  - **Entonces** se filtran en tiempo real título, grupo de release y edición y se actualiza el contador `Showing X of Y releases`.
  - **Y cuando** el patrón regex es inválido, se muestra estado de error sin fallar la vista.

- `CA-006`: **Filtrado por facetas, Custom Formats y rangos**
  - **Dado** releases con distintos formatos, idiomas, tamaños, seeders y puntuaciones CF.
  - **Cuando** el usuario selecciona facetas (ej. `2160p`, `HEVC`, `Dolby Vision`, excluir `CAM`, tamaño `5–25 GB`, seeders `>= 10`).
  - **Entonces** solo permanecen visibles las releases que cumplen simultáneamente todos los criterios activos.

- `CA-007`: **Re-búsqueda por indexadores desde UI**
  - **Dado** indexadores seleccionados en el panel de preselección.
  - **Cuando** el usuario pulsa *Search Selected*.
  - **Entonces** se despacha `fetchReleases` incluyendo `indexerIds` hacia `/api/v3/release`.

- `CA-008`: **Guardado en `CustomFilters`**
  - **Dado** un conjunto de filtros activos traducibles a `CustomFilter`.
  - **Cuando** el usuario introduce un nombre y pulsa *Save Filter*.
  - **Entonces** se invoca `saveCustomFilter` con `type: 'releases'` y las reglas equivalentes.

---

## 4. Trazabilidad Requisito -> Criterio -> Prueba

| Requisito | Criterio de Aceptación | Prueba Automatizada / Verificación |
| --------- | ---------------------- | ---------------------------------- |
| `RF-001`, `RN-001` | `CA-001`, `CA-002` | `ReleaseSearchServiceFixture` (`should_filter_interactive_search_to_requested_indexer_ids`, `should_not_include_requested_indexer_when_tags_do_not_match`, `should_search_all_eligible_indexers_when_indexer_ids_empty_or_null`) — 7/7 tests en `ReleaseSearchServiceFixture` en verde |
| `RF-002`, `RN-003` | `CA-003` | `ReleaseMediaAttributesParserFixture` — 10/10 casos de prueba en verde |
| `RF-002` | `CA-004` | `ReleaseResourceMapperFixture` (`should_map_structured_media_attributes_from_decision`) — 1/1 en verde |
| `RF-003..RF-007`, `RN-002` | `CA-005..CA-008` | Verificados en verde: `tsc --noEmit --skipLibCheck`, `yarn lint` (0 errores/warnings), `yarn stylelint-windows` (0 errores/warnings) y `yarn build` (`webpack 5.113.0`) |

---

## 5. Checklist de Implementación (Radarr)

- [x] `ADR-0003` aceptado y `SPEC-0002` registrada.
- [x] `SearchCriteriaBase.IndexerIds`, sobrecargas en `ISearchForReleases` / `ReleaseSearchService` y parámetro `indexerIds` en `ReleaseController`.
- [x] `ReleaseMediaAttributes`, `ReleaseMediaAttributesParser` y mapeo en `ReleaseResource`.
- [x] Pruebas unitarias NUnit en `ReleaseSearchServiceFixture`, `ReleaseMediaAttributesParserFixture` y `ReleaseResourceMapperFixture` en verde (17/17 en `Radarr.Core.Test.dll` y 1/1 en `Radarr.Api.Test.dll`, compilación `src/Radarr.sln` con 0 advertencias y 0 errores).
- [x] Operadores `regex`/`notRegex`, ampliación de `releaseActions.js`, `releaseAdvancedFilter.ts`, `InteractiveSearchAdvancedFilter.tsx` e integración en `InteractiveSearch.tsx` (`tsc`, `eslint`, `stylelint` y `webpack build` en verde).
- [x] Claves nuevas añadidas en orden alfabético en `src/NzbDrone.Core/Localization/Core/en.json` y JSON validado.
- [x] Mapas de clases `04` y `05`, `CHANGELOG.md` (`[Unreleased]`) y sesión `.ai/sessions/` actualizados.
