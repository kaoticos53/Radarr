# Preguntas Abiertas y Supuestos Provisionales

Registro de decisiones pendientes, incógnitas de negocio o técnicas que requieren validación. Si un agente encuentra una ambigüedad, debe formular una pregunta con ID en este archivo en lugar de inventar la respuesta.

## Preguntas Abiertas

| ID | Pregunta / Incógnita | Impacto Arquitectónico | Estado | Supuesto Provisional |
| -- | -------------------- | ---------------------- | ------ | -------------------- |
| `Q-001` | ¿El desarrollo futuro sobre este repositorio buscará contribuir PRs al proyecto upstream `Radarr/Radarr` o evolucionar como un fork con funcionalidades propias? | Alto | Abierta | Mantener compatibilidad estricta con la rama `develop` y las convenciones de [`CONTRIBUTING.md`](../../CONTRIBUTING.md). |
| `Q-003` | ¿Las migraciones de base de datos en nuevas specs deben validarse ejecutando pruebas contra una instancia real de PostgreSQL además de SQLite? | Medio | Abierta | Evitar SQL específico de motor sin ramas explícitas `IfDatabase("sqlite")` / `IfDatabase("postgres")` y cubrir siempre con `MigrationTest`. |

---

## Preguntas Cerradas (Histórico de Decisiones)

| ID | Pregunta | Resolución / Decisión | Spec / ADR | Fecha |
| -- | -------- | --------------------- | ---------- | ----- |
| `Q-002` | Para nuevas pantallas o refactorizaciones en `frontend/`, ¿exigir TypeScript + `@tanstack/react-query` evitando nuevos slices Redux? | Sí: las pantallas nuevas y refactorizaciones usan TypeScript + `@tanstack/react-query` (`useApiQuery`), manteniendo Redux solo en estado compartido heredado (`Store/Actions`). | `ADR-0006` / `SPEC-0007` | 2026-12-13 |
| `Q-000` | ¿Cómo introducir desarrollo guiado por especificaciones (SDD), memoria IA y mapas de clases en un repositorio maduro de Radarr sin romper su código ni CI? | Incorporación estrictamente aditiva de `AGENTS.md`, `.ai/`, `docs/` (incluyendo `overview.md`, 5 mapas de clases, specs y ADRs) y `CHANGELOG.md` respetando los archivos existentes de Radarr. | `ADR-0001` / `ADR-0002` / `SPEC-0001` | 2026-12-13 |
