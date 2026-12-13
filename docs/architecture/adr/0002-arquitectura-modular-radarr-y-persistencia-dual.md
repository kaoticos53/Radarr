# ADR-0002: Arquitectura Modular Baseline de Radarr y Persistencia Dual

| Campo | Valor |
| ----- | ----- |
| **Fecha** | 2026-12-13 |
| **Estado** | Aceptado |
| **Decisores** | Baseline arquitectónico verificado del repositorio Radarr |

## Contexto

Toda nueva especificación (`SPEC-NNNN`) que se redacte e implemente en Radarr debe integrarse armónicamente con la arquitectura vigente del repositorio. Este ADR registra como contrato arquitectónico baseline las decisiones estructurales ya presentes en el código base a fecha `2026-12-13`.

## Decisión

Toda evolución futura en Radarr respetará los siguientes pilares verificados:

1. **Capas y DI (.NET 10 + DryIoc):**
   - Grafo de dependencias unidireccional: `Radarr`/`Radarr.Console` -> `Radarr.Host` -> (`Radarr.Api.V3`, `Radarr.Http`, `Radarr.SignalR`) -> `Radarr.Core` -> `Radarr.Common`.
   - Registro automático de servicios por convención mediante `Bootstrap.ASSEMBLIES` sobre DryIoc (`5.4.3`).
   - Calidad estricta en compilación (`TreatWarningsAsErrors=true`, `EnforceCodeStyleInBuild=true`, `StyleCop.Analyzers.Unstable`).

2. **Persistencia Dual (Dapper + FluentMigrator):**
   - Todas las entidades persistidas heredan de `ModelBase`, se registran en `TableMapping.cs` y usan `BasicRepository<TModel>` (con retry Polly ante `SQLiteErrorCode.Busy`).
   - Toda migración hereda de `NzbDroneMigrationBase` y debe ser válida para **SQLite** y **PostgreSQL**.

3. **Desacoplamiento por Mensajería y Extensibilidad (`ThingiProvider`):**
   - Comunicación entre módulos mediante `IEventAggregator` (`IEvent`, `IHandle<T>`, `IHandleAsync<T>`) y ejecución asíncrona mediante `Command` + `IExecute<T>` en `CommandQueueManager`.
   - Nuevas integraciones externas (indexadores, clientes de descarga, listas, notificaciones, metadata) se construyen sobre `ThingiProvider` (`IProvider`, `ProviderDefinition`, `ProviderFactory`, `ProviderControllerBase`).

4. **API V3, SignalR y Frontend Híbrido:**
   - Endpoints REST bajo `Radarr.Api.V3` heredando de `RestController<T>` / `RestControllerWithSignalR<TResource, TModel>` con `FluentValidation` (`ResourceValidator`).
   - Frontend React 18 + TypeScript 5.9 con `QueryClientProvider` (`@tanstack/react-query`) y Redux (`Store/Actions`), sincronizado vía `MessageHub` SignalR, con cadenas centralizadas en `src/NzbDrone.Core/Localization/en.json`.

## Consecuencias

### Positivas
- Consistencia total entre módulos nuevos y existentes; reutilización inmediata de validación, OpenAPI, SignalR y esquema dinámico `ClientSchema`.
- Cero fragmentación de frameworks de acceso a datos o buses de mensajes paralelos.

### Negativas / Compromisos (Trade-offs)
- Las migraciones requieren cuidado adicional para soportar simultáneamente SQLite y PostgreSQL.
- El frontend convive con código histórico JS/Redux y TypeScript/`@tanstack/react-query` hasta completar la modernización gradual.

## Alternativas Consideradas

1. **Introducir EF Core o MediatR en paralelo:** Descartada por duplicar infraestructura de persistencia y mensajería ya resuelta con Dapper/FluentMigrator e `IEventAggregator`/`CommandQueueManager`.
2. **Reescribir el store Redux completo antes de desarrollar nuevas features:** Descartada por alto coste; se adopta convivencia controlada con `@tanstack/react-query`.
