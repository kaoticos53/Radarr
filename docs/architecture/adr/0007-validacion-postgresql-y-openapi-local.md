# ADR-0007: Validación Dual Real con PostgreSQL y Regeneración Local de OpenAPI V3

| Campo | Valor |
| ----- | ----- |
| **ID** | `ADR-0007` |
| **Título** | Validación Dual Real con PostgreSQL y Regeneración Local de OpenAPI V3 |
| **Estado** | `Aceptado` |
| **Fecha** | 2026-12-13 |
| **Decisores** | Usuario, Antigravity |
| **Specs relacionadas** | [`SPEC-0008`](../../specs/0008-openapi-y-paridad-postgresql.md) |
| **Pregunta resuelta** | [`Q-003`](../../../.ai/memory/open-questions.md) |

## 1. Contexto y Problema

El proyecto tenía pendiente resolver [`Q-003`](../../../.ai/memory/open-questions.md) sobre la validación real de migraciones y repositorios contra PostgreSQL además de SQLite, y también requería actualizar `src/Radarr.Api.V3/openapi.json` con los nuevos endpoints (`/api/v3/searchfilter*`, `includeHidden`, `indexerIds`) sin depender de `docs.sh` (`dotnet tool install` bloqueado en entornos offline/proxy).

## 2. Alternativas Consideradas

- **Opción A — Solo SQLite en tests locales y esperar a CI para PostgreSQL/OpenAPI:** Deja sin verificar la compatibilidad real en PostgreSQL antes del commit y mantiene `openapi.json` desactualizado.
- **Opción B — Scripts reproducibles locales en Windows (`scripts/test-postgres.ps1` y `scripts/update-openapi.ps1`):**
  1. Para PostgreSQL: usar los binarios instalados (`PostgreSQL 17` — `initdb` + `pg_ctl`) sobre un directorio temporal aislado y puerto efímero (`54399`) pasando `Radarr__Postgres__*` a `DbTest`/`MigrationTest` sin tocar instancias ni datos del sistema.
  2. Para OpenAPI V3: arrancar una instancia temporal en modo Debug (`-data=<temp> -nobrowser`) con `AuthenticationMethod=None` y guardar el esquema generado en tiempo real por `app.UseSwagger()` (`/docs/v3/openapi.json`) en `src/Radarr.Api.V3/openapi.json`.

## 3. Decisión

Adoptar la **Opción B** y cerrar `Q-003`:
1. Toda spec que añada migraciones o entidades en `TableMapping` debe ejecutarse tanto en SQLite como contra un clúster PostgreSQL real mediante `.\scripts\test-postgres.ps1`.
2. Todo cambio en controladores/recursos de `Radarr.Api.V3` debe regenerar `src/Radarr.Api.V3/openapi.json` con `.\scripts\update-openapi.ps1` (o `./docs.sh` en CI/entornos con NuGet online).

## 4. Consecuencias

- **Positivas:** Paridad SQLite/PostgreSQL verificada en local en segundos sin requerir Docker activo, y esquema OpenAPI V3 siempre sincronizado con el código sin depender de `dotnet tool install`.
- **Negativas:** `scripts/test-postgres.ps1` requiere binarios de PostgreSQL instalados localmente (`PostgreSQL 17` disponible en esta máquina) o Docker en otros entornos.
