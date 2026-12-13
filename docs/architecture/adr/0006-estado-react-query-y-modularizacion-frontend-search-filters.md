# ADR-0006: Estado Servidor con @tanstack/react-query y Modularización Frontend en Search Filters

| Campo | Valor |
| ----- | ----- |
| **ID** | `ADR-0006` |
| **Título** | Estado Servidor con @tanstack/react-query y Modularización Frontend en Search Filters |
| **Estado** | `Aceptado` |
| **Fecha** | 2026-12-13 |
| **Decisores** | Usuario, Antigravity |
| **Specs relacionadas** | [`SPEC-0007`](../../specs/0007-modularizacion-frontend-y-react-query-search-filters.md) |
| **Pregunta resuelta** | [`Q-002`](../../../.ai/memory/open-questions.md) |

## 1. Contexto y Problema

El repositorio mantenía abierta la pregunta [`Q-002`](../../../.ai/memory/open-questions.md) sobre si las pantallas nuevas o refactorizadas debían exigir TypeScript estricto + `@tanstack/react-query` evitando acoplarse a acciones Redux heredadas. En particular, `EditSearchFilterModalContent.tsx` superaba las 1.100 líneas y despachaba acciones Redux (`fetchIndexers`, `fetchLanguages`, `fetchTags`) para poblar sus opciones.

## 2. Alternativas Consideradas

- **Opción A — Seguir usando slices Redux (`settingsActions`, `tagActions`):** Mezcla dos gestores de caché servidor (`Redux` y `@tanstack/react-query`) dentro de la misma característica y exige `dispatch` + selectores de `AppState`.
- **Opción B — Hooks `@tanstack/react-query` dedicados sobre `useApiQuery` + subcomponentes modulares:** Unifica toda la vista `Settings/SearchFilters/` en `@tanstack/react-query` y divide el modal en secciones cohesivas bajo `Sections/` (< ~250 líneas por archivo).

## 3. Decisión

Adoptar la **Opción B** y cerrar `Q-002`:
1. Toda pantalla o refactorización nueva en `frontend/src/` usará **TypeScript + `@tanstack/react-query`** (`useApiQuery` / `useMutation`) para estado servidor, manteniendo Redux únicamente donde gobierna estado global compartido heredado (`InteractiveSearch`, `Movies`, `Queue`, `Command`).
2. `Settings/SearchFilters/` elimina cualquier importación de `react-redux` o `Store/Actions/*`, obteniendo indexadores, etiquetas e idiomas desde `useSearchFilterOptions.ts` (`/indexer`, `/tag`, `/language`).
3. El formulario de `EditSearchFilterModalContent.tsx` se organiza en secciones reutilizables bajo `frontend/src/Settings/SearchFilters/Sections/` con `ChipSelector` compartido.

## 4. Consecuencias

- **Positivas:** Código más legible y mantenible (<250 líneas por componente), desacoplamiento total respecto a Redux en `SearchFilters` y caché declarativa consistente.
- **Negativas:** Si se añade o borra un tag/indexador desde otra vista Redux sin recargar, `@tanstack/react-query` lo actualizará al reenfocar o re-consultar conforme a su configuración estándar (`staleTime`).
