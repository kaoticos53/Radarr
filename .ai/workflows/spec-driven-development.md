# Flujo de Desarrollo Guiado por Especificaciones (SDD)

Regla canónica del repositorio: **no se implementa nada que no esté en una spec aceptada**.

## 1. Ciclo de Vida de una Especificación

```text
Idea ──► Borrador ──► En revisión ──► Aceptada ──► En implementación ──► Implementada
                          │                                │
                          └────────► Rechazada            └──► Obsoleta (si se reemplaza)
```

| Estado | Significado | Quién lo cambia |
| ------ | ----------- | --------------- |
| `Borrador` | En redacción inicial; sujeto a cambios estructurales | Redactor de specs |
| `En revisión` | Completa y lista para crítica técnica | Redactor / Revisor |
| `Aceptada` | Contrato técnico vigente; lista para implementar | Arquitecto / Revisor |
| `En implementación` | Código en desarrollo activo contra la spec | Implementador |
| `Implementada` | Todos los criterios de aceptación verificados con tests | Revisor / QA |
| `Obsoleta` | Reemplazada por otra especificación | Cualquiera con justificación |

## 2. Antes de Implementar (Definition of Ready)

- [ ] Estado formal `Aceptada`.
- [ ] Alcance y No-Objetivos explícitos.
- [ ] Requisitos con identificadores estables (`RF-NNN`, `RNF-NNN`, `RN-NNN`).
- [ ] Criterios de aceptación verificables (`CA-NNN`) en formato Dado/Cuando/Entonces.
- [ ] Casos borde y respuestas de error definidos.
- [ ] Decisiones estructurales respaldadas por un ADR si aplica.

## 3. Checklist de Impacto Específico para Radarr

Toda spec nueva o modificada en Radarr debe evaluar explícitamente estos 7 ejes:

1. **Dominio y Core (`src/NzbDrone.Core`):** ¿Qué entidades, servicios, especificaciones (`DecisionEngine` / `MovieImport`) o eventos (`IEvent`) introduce o altera?
2. **Persistencia y Migraciones (`Datastore`):** ¿Requiere cambios en `TableMapping.cs` o una nueva migración `NzbDroneMigrationBase` (actualmente última `243`) compatible con SQLite y PostgreSQL?
3. **Mensajería y Trabajos (`Messaging` / `Jobs`):** ¿Requiere nuevos `Command` + `IExecute<T>`, `ScheduledTask` o suscriptores `IHandle<T>`?
4. **API V3 y Contratos HTTP (`Radarr.Api.V3` / `Radarr.Http`):** ¿Añade o cambia recursos `RestResource`, validadores `ResourceValidator`, endpoints o el esquema OpenAPI (`./docs.sh`)?
5. **Tiempo Real (`Radarr.SignalR`):** ¿Debe emitir `ModelEvent<T>` / `SignalRMessage` mediante `RestControllerWithSignalR` o `MessageHub`?
6. **Interfaz de Usuario y Textos (`frontend/` + `en.json`):** ¿Qué vistas/componentes cambian (Redux vs `@tanstack/react-query`) y qué claves nuevas deben añadirse a `src/NzbDrone.Core/Localization/en.json`?
7. **Pruebas y Calidad:** ¿Qué tests NUnit (`CoreTest`, `DbTest`, `MigrationTest`, `Api.Test`, `Integration.Test`) cubren los `CA-NNN` alcanzando ≥80% de cobertura en código nuevo, sin warnings ni errores de ESLint/Stylelint?

## 4. Identificadores Estables

- `RF-NNN`: Requisito funcional.
- `RNF-NNN`: Requisito no funcional (rendimiento, seguridad, compatibilidad).
- `RN-NNN`: Regla de negocio / invariante de dominio.
- `CA-NNN`: Criterio de aceptación (Gherkin).
- `Q-NNN`: Pregunta abierta o incógnita pendiente en `.ai/memory/open-questions.md`.
- `ADR-NNNN`: Registro de decisión arquitectónica en `docs/architecture/adr/`.
