# SPEC-0003: Filtros de Búsqueda Automáticos (Settings → Search Filters)

| Campo | Valor |
| ----- | ----- |
| **ID** | `SPEC-0003` |
| **Título** | Filtros de Búsqueda Automáticos (Settings → Search Filters) |
| **Estado** | `Implementada` |
| **Autor** | Antigravity |
| **Fecha de creación** | 2026-12-13 |
| **Última actualización** | 2026-12-13 |

## 1. Contexto y Objetivos

Permitir al usuario definir filtros persistentes y reutilizables en **Settings → Search Filters** que se apliquen automáticamente durante la evaluación de releases en Radarr (búsqueda interactiva, búsqueda automática y RSS Sync), ocultando o rechazando las releases que no cumplan los criterios definidos.

### En Alcance
- Modelo `SearchFilter`, repositorio, servicio, evaluador `SearchFilterEvaluator`, migración `244_add_search_filters` compatible con SQLite y PostgreSQL, y mapeo en `TableMapping.cs`.
- Especificación `SearchFilterSpecification` integrada en `DecisionEngine` con razones `SearchFilter` y `SearchFilterHidden`.
- Controlador `/api/v3/searchfilter` (`SearchFilterController`) y parámetro `includeHidden` en `GET /api/v3/release`.
- Sección completa **Settings → Search Filters** (`/settings/searchfilters`) en React + TypeScript + `@tanstack/react-query` y opción *"Include hidden by Search Filters"* en `InteractiveSearch`.
- Pruebas unitarias y de migración NUnit, localización en `en.json` y verificación completa de build y linters.

### Fuera de Alcance
- Eliminación de los filtros efímeros inline implementados en `SPEC-0002` (conviven como refinamiento adicional en la vista).
- Importación/exportación masiva de JSON para `SearchFilters`.

---

## 2. Requisitos

### Requisitos Funcionales
- `RF-001`: El sistema debe persistir entidades `SearchFilter` (`Name`, `Enabled`, `Action` [`Hide`/`Reject`], `Criteria`, `IndexerIds`, `Tags`) en SQLite y PostgreSQL mediante la migración `244_add_search_filters`.
- `RF-002`: `SearchFilterEvaluator` debe evaluar las condiciones configuradas en `Criteria` (lógica `OR` dentro de cada lista multivalor y `AND` entre criterios activos): resoluciones, fuentes, códecs vídeo, códecs audio, canales audio, formatos HDR, idiomas, edición, grupo de release, tamaño mín/máx (GB), seeders mínimos, edad máxima (días), protocolo, Freeleech, términos/regex requeridos (`RequiredTerms`) y términos/regex excluidos (`IgnoredTerms`).
- `RF-003`: `SearchFilterService.EnabledFor(movieTags, indexerId)` debe seleccionar los filtros habilitados aplicables según ámbito de indexadores (vacío = todos) y etiquetas (`Tags`, vacío = todas las películas).
- `RF-004`: `SearchFilterSpecification` debe integrarse en `DownloadDecisionMaker` rechazando releases que incumplan cualquier filtro aplicable con `DownloadRejectionReason.SearchFilterHidden` (si `Action == Hide`) o `DownloadRejectionReason.SearchFilter` (si `Action == Reject`).
- `RF-005`: `GET /api/v3/release` debe ocultar por defecto las releases rechazadas con `SearchFilterHidden`, permitiendo mostrarlas únicamente si se pasa `includeHidden=true`.
- `RF-006`: La API V3 debe exponer CRUD completo en `/api/v3/searchfilter` con validación `FluentValidation` (nombre obligatorio y único, rangos de tamaño/seeders/edad no negativos y `MinSizeGb <= MaxSizeGb`).
- `RF-007`: La interfaz debe añadir la sección **Settings → Search Filters** accesible desde Settings y Sidebar, con listado de tarjetas, creación/edición/clonado/borrado de filtros, toggle de activación y opción en `InteractiveSearch` para incluir resultados ocultos.

### Requisitos No Funcionales y Restricciones
- `RNF-001`: Compatibilidad dual SQLite y PostgreSQL.
- `RNF-002`: Compilación sin warnings (`TreatWarningsAsErrors=true`, StyleCop) y linters frontend en verde (`tsc`, ESLint, Stylelint, Webpack).
- `RNF-003`: Cobertura NUnit ≥80% sobre `SearchFilterEvaluator`, `SearchFilterSpecification` y migración `244`.

### Reglas de Negocio
- `RN-001`: Un filtro con `Enabled = false` no afecta a ninguna búsqueda.
- `RN-002`: Si fallan simultáneamente un filtro en modo `Reject` y otro en modo `Hide`, prevalece `Hide` (`SearchFilterHidden`) para ocultar la release en los resultados por defecto.
- `RN-003`: Si `IndexerIds` está vacío aplica a todos los indexadores; si `Tags` está vacío aplica a todas las películas; si no están vacíos deben coincidir con el indexador y al menos una etiqueta de la película respectivamente.
- `RN-004`: `MinSeeders` se evalúa sobre `TorrentInfo`; una release Usenet no falla por `MinSeeders` salvo que también se exija `Protocol = Torrent`.

---

## 3. Criterios de Aceptación (Gherkin)

- `CA-001`: **Filtro automático en modo Hide oculta resultados**
  - **Dado** un filtro activo en modo `Hide` que exige resolución `2160p` y códec `HEVC`.
  - **Cuando** se busca una película y un indexador devuelve una release `1080p x264`.
  - **Entonces** `SearchFilterSpecification` rechaza con `SearchFilterHidden` y `GET /api/v3/release` (con `includeHidden=false`) no la incluye en la respuesta.

- `CA-002`: **Filtro automático en modo Reject marca rechazo visible**
  - **Dado** un filtro activo en modo `Reject` que exige `MinSeeders = 10`.
  - **Cuando** un torrent tiene `3` seeders.
  - **Entonces** `SearchFilterSpecification` rechaza con `SearchFilter`, la release no se descarga automáticamente y permanece visible con el motivo de rechazo en `InteractiveSearch`.

- `CA-003`: **Ámbito por Indexadores y Tags**
  - **Dado** un filtro restringido al tag `4k` e indexador `5`.
  - **Cuando** se evalúa una release de una película sin el tag `4k` o proveniente del indexador `2`.
  - **Entonces** el filtro no aplica y la release no es rechazada por ese filtro.

- `CA-004`: **Evaluación completa de condiciones técnicas y regex**
  - **Dado** filtros configurados con `HdrFormats`, `AudioChannels`, `Languages`, `Edition`, `ReleaseGroup`, `MinSizeGb`/`MaxSizeGb`, `MaxAgeDays`, `Protocol`, `FreeleechOnly`, `RequiredTerms` e `IgnoredTerms`.
  - **Cuando** `SearchFilterEvaluator.Evaluate` evalúa una release.
  - **Entonces** acepta solo si cumple todas las condiciones activas y devuelve el motivo detallado del primer incumplimiento en caso contrario.

- `CA-005`: **Persistencia y migración 244**
  - **Dado** una base de datos SQLite/PostgreSQL nueva o existente.
  - **Cuando** se ejecuta `add_search_filters` (`Migration(244)`).
  - **Entonces** la tabla `SearchFilters` queda creada y soporta inserción, actualización y consulta vía `SearchFilterRepository`.

- `CA-006`: **Gestión desde Settings → Search Filters**
  - **Dado** un usuario en `/settings/searchfilters`.
  - **Cuando** crea, edita, activa/desactiva o elimina un filtro mediante el modal.
  - **Entonces** los cambios se persisten vía `/api/v3/searchfilter` y la vista se actualiza inmediatamente.

---

## 4. Trazabilidad Requisito -> Criterio -> Prueba

| Requisito | Criterio de Aceptación | Prueba Automatizada / Verificación |
| --------- | ---------------------- | ---------------------------------- |
| `RF-001`, `RNF-001` | `CA-005` | `244_add_search_filtersFixture` |
| `RF-002`, `RN-004` | `CA-004` | `SearchFilterEvaluatorFixture` |
| `RF-003`, `RF-004`, `RN-001..RN-003` | `CA-001`, `CA-002`, `CA-003` | `SearchFilterSpecificationFixture` |
| `RF-005..RF-007`, `RNF-002` | `CA-006` | Build `.NET`, `tsc`, `eslint`, `stylelint`, `webpack build` y verificación en `http://localhost:7878` |

---

## 5. Checklist de Implementación (Radarr)

- [x] `ADR-0004` aceptado y `SPEC-0003` registrada.
- [x] Dominio `NzbDrone.Core.SearchFilters` (`SearchFilter`, `SearchFilterCriteria`, `SearchFilterAction`, `SearchFilterRepository`, `SearchFilterService`, `SearchFilterEvaluator`).
- [x] Migración `244_add_search_filters.cs` y mapeo en `TableMapping.cs`.
- [x] `DownloadRejectionReason.SearchFilter` / `SearchFilterHidden` y `SearchFilterSpecification`.
- [x] `SearchFilterResource`, `SearchFilterController` y parámetro `includeHidden` en `ReleaseController`.
- [x] Pruebas NUnit (`SearchFilterEvaluatorFixture`, `SearchFilterSpecificationFixture`, `244_add_search_filtersFixture`) en verde (`28/28` en `Radarr.Core.Test.dll` incluyendo tests relacionados + `1/1` en `Radarr.Api.Test.dll`).
- [x] Frontend `Settings/SearchFilters/*`, rutas, `Settings.tsx`, `PageSidebar.tsx`, `InteractiveSearch.tsx` y claves `en.json` en verde (`tsc`, `eslint`, `stylelint-windows`, `webpack build`).
- [x] Mapas de clases `01`, `04`, `05`, `CHANGELOG.md` y sesión `.ai/sessions/` actualizados; verificación en vivo sobre `http://localhost:7878` (`GET /settings/searchfilters` HTTP 200 y CRUD completo en `/api/v3/searchfilter`).
