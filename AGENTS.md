# AGENTS.md

Instrucciones canónicas para **cualquier agente de IA o desarrollador** que trabaje en este repositorio.
Si algo contradice este archivo, prevalece este archivo; si el cambio es deliberado, actualízalo en el mismo commit/PR.

## 1. Contexto del Proyecto

- **Proyecto:** Radarr
- **Propósito:** PVR y gestor automatizado de colecciones de películas para usuarios de Usenet y BitTorrent (búsqueda, evaluación de calidad y formatos personalizados, descarga, seguimiento, importación, renombrado, metadatos y notificaciones).
- **Stack principal:**
  - **Backend:** C# / .NET 10 (`global.json` SDK `10.0.405`), ASP.NET Core, DryIoc (`5.4.3`), Dapper (`2.1.100`) + FluentMigrator (`8.0.1`) sobre SQLite y PostgreSQL, SignalR, FluentValidation (`9.5.4`), NLog (`5.5.1`), NUnit (`4.6.1`).
  - **Frontend (`frontend/`):** React (`18.3.1`), TypeScript (`5.9.3`), estado híbrido Redux (`4.2.1`) + `@tanstack/react-query` (`5.108.4`), `@microsoft/signalr` (`10.0.11`), Webpack (`5.113.0`), ESLint (`8.57.1`), Stylelint (`15.11.0`), Prettier (`2.8.8`), Node `24+` + Yarn.
- **Arquitectura:** Monolito modular en capas orientado a eventos (`IEventAggregator`) y comandos en cola (`IManageCommandQueue`), con sistema de plugins tipado (`ThingiProvider`), API REST V3 versionada y tiempo real vía SignalR.
- **Idioma:** Documentación, especificaciones, ADRs, memoria, sesiones y explicaciones en **español**; identificadores de código (clases, interfaces, variables, métodos, tests, claves en `en.json`) en **inglés**.

## 2. Orden de Lectura Obligatorio Antes de Trabajar

Antes de realizar modificaciones, cualquier agente debe leer en este orden estricto:
1. Este archivo (`AGENTS.md`).
2. [`.ai/memory/project.md`](.ai/memory/project.md) — contexto estable del producto, invariantes y glosario del dominio.
3. [`.ai/memory/open-questions.md`](.ai/memory/open-questions.md) — decisiones pendientes e incógnitas abiertas.
4. El resumen de la sesión más reciente en [`.ai/sessions/INDEX.md`](.ai/sessions/INDEX.md).
5. La arquitectura general en [`docs/architecture/overview.md`](docs/architecture/overview.md) y el mapa de clases afectado en [`docs/architecture/class-maps/README.md`](docs/architecture/class-maps/README.md).
6. La especificación afectada en [`docs/specs/`](docs/specs/) y los ADRs correspondientes en [`docs/architecture/adr/`](docs/architecture/adr/).

> [!IMPORTANT]
> **No empieces a programar una funcionalidad que no exista como spec formalmente `Aceptada`.**

## 3. Comandos Canónicos de Desarrollo

### Backend (.NET 10)

```bash
# Limpiar solución
dotnet clean src/Radarr.sln -c Debug

# Restaurar y compilar (Windows)
dotnet msbuild -restore src/Radarr.sln -p:Configuration=Debug -p:Platform=Windows -t:PublishAllRids

# Restaurar y compilar (Posix: Linux / macOS)
dotnet msbuild -restore src/Radarr.sln -p:Configuration=Debug -p:Platform=Posix -t:PublishAllRids

# Compilar solución (Windows / sin restaurar si NuGet ya está restaurado)
dotnet build src/Radarr.sln --no-restore -c Debug -p:Platform=Windows

# Ejecutar aplicación local (desde _output o pasando SolutionDir para stylecop.json, en http://localhost:7878)
.\_output\net10.0\win-x64\Radarr.Console.exe -nobrowser
# o con dotnet run:
dotnet run --no-build --project src/NzbDrone.Console/Radarr.Console.csproj -p:SolutionDir=src\
# Flujo integrado en Windows (detiene instancia previa, compila frontend + backend, sincroniza UI sin anidamiento y arranca):
.\scripts\dev-run.ps1
```

### Pruebas Backend (NUnit)

```bash
# Ejecutar suite vía script oficial (Git Bash / Linux / macOS)
./test.sh Windows Unit Test
./test.sh Windows Unit Coverage

# Ejecutar pruebas unitarias filtradas directamente con dotnet test sobre ensamblados en _tests/
dotnet test _tests/Radarr.Core.Test.dll --filter:"Category!=ManualTest&Category!=IntegrationTest&Category!=AutomationTest&Category!=LINUX"

# Ejecutar pruebas DbTest / MigrationTest contra una instancia efímera de PostgreSQL en Windows
.\scripts\test-postgres.ps1
```

### Frontend (React + TypeScript)

```bash
# Habilitar Yarn vía Corepack si no está disponible en PATH
corepack enable

# Instalar dependencias y compilar/observar cambios
yarn install
yarn start
yarn build

# Linters de JS/TS y CSS
yarn lint
yarn lint-fix
yarn stylelint-windows   # En Linux/macOS: yarn stylelint-linux
```

### Documentación OpenAPI V3

```bash
./docs.sh Windows   # o Linux / Mac

# Alternativa offline local en Windows (arranca instancia temporal Debug y guarda src/Radarr.Api.V3/openapi.json):
.\scripts\update-openapi.ps1
```

## 4. Reglas de Arquitectura e Inversión de Dependencias

- **Dirección de dependencias permitida en `src/Radarr.sln`:**
  - `Radarr` / `Radarr.Console` ──► `Radarr.Host` (+ `Radarr.Windows` en ejecutable Windows)
  - `Radarr.Host` ──► `Radarr.Api.V3`, `Radarr.Http`, `Radarr.SignalR`, `Radarr.Core`, `Radarr.Common`
  - `Radarr.Api.V3` ──► `Radarr.Core`, `Radarr.Http`
  - `Radarr.Http` ──► `Radarr.Core`, `Radarr.SignalR`
  - `Radarr.SignalR` ──► `Radarr.Core`, `Radarr.Common`
  - `Radarr.Core` ──► `Radarr.Common`
- **Prohibición estricta:** `Radarr.Core` y `Radarr.Common` **nunca** deben referenciar `Radarr.Http`, `Radarr.Api.V3`, `Radarr.Host` ni `Radarr.SignalR`.
- **Convención de `RootNamespace`:** Según [`src/Directory.Build.props`](src/Directory.Build.props), los proyectos con nombre `Radarr.*` reemplazan `Radarr` por `NzbDrone` en `<RootNamespace>` (ej. `Radarr.Core` usa `NzbDrone.Core`), salvo `Radarr.Http` y `Radarr.Api.V3` que mantienen sus namespaces `Radarr.Http.*` y `Radarr.Api.V3.*`.
- **Persistencia dual (SQLite + PostgreSQL):** Toda entidad persistida hereda de `ModelBase`, se registra en [`src/NzbDrone.Core/Datastore/TableMapping.cs`](src/NzbDrone.Core/Datastore/TableMapping.cs) y requiere migración `NzbDroneMigrationBase` compatible con ambos motores (o ramas explícitas `IfDatabase("sqlite")` / `IfDatabase("postgres")`).
- **Desacoplamiento por eventos y comandos:** Los módulos de dominio se comunican mediante `IEventAggregator` (`IEvent`, `IHandle<TEvent>`, `IHandleAsync<TEvent>`) y trabajos en segundo plano mediante `Command` + `IExecute<TCommand>` despachados por `IManageCommandQueue`.
- **Integraciones extensibles:** Todo nuevo indexador, cliente de descarga, lista de importación, notificador o proveedor de metadatos debe implementar el patrón `ThingiProvider` (`IProvider`, `ProviderDefinition`, `ProviderFactory`, `ProviderControllerBase`).
- **Localización:** Toda cadena visible en UI o errores mostrados al usuario debe definirse en `src/NzbDrone.Core/Localization/Core/en.json` y consumirse vía `ILocalizationService.GetLocalizedString` (backend) o `translate(...)` (frontend). No traducir mensajes de log.

## 5. Convenciones de Código y Calidad

- **Compilación estricta:** `TreatWarningsAsErrors=true`, `EnforceCodeStyleInBuild=true`, `AnalysisLevel=6.0-all` y `StyleCop.Analyzers.Unstable` habilitados en [`src/Directory.Build.props`](src/Directory.Build.props).
- **Estilo y formato:** Respetar [`.editorconfig`](.editorconfig) (4 espacios en C# y JS/TS, fin de línea LF en commits). Ejecutar `yarn lint-fix` y `yarn stylelint-windows` antes de cerrar cambios de UI.
- **Validación:** Validar entradas en API V3 con `ResourceValidator<TResource>` (FluentValidation) en controladores `RestController<TResource>` y en dominio con validadores dedicados.
- **Cobertura de pruebas:** Cumplir con el estándar de [`CONTRIBUTING.md`](CONTRIBUTING.md): cobertura mínima del **80%** en código nuevo usando NUnit (`CoreTest`, `DbTest`, `MigrationTest`, `TestBase`).
- **Seguridad:** Sin secretos, claves API reales, tokens ni credenciales en el código o repositorios. No exponer URLs de webhooks o API keys en logs.

## 6. Flujo de Trabajo (Spec-Driven Development)

1. **Especificar:** Redacta o actualiza la spec en `docs/specs/` (a partir de [`docs/specs/_template.md`](docs/specs/_template.md)) con identificadores estables (`RF-`, `RNF-`, `RN-`, `CA-`). Si falta información, registra una pregunta en [`.ai/memory/open-questions.md`](.ai/memory/open-questions.md).
2. **Decidir:** Si la funcionalidad requiere una decisión estructural (esquema BD, API pública V3, cambio de estado en frontend, dependencias externas), crea un ADR en `docs/architecture/adr/` desde [`docs/architecture/adr/_template.md`](docs/architecture/adr/_template.md).
3. **Implementar:** Cambios mínimos y atómicos satisfaciendo exclusivamente los requisitos de la spec `Aceptada`.
4. **Probar:** Cobertura de todos los criterios de aceptación con tests automatizados (NUnit y linters frontend).
5. **Documentar:** Actualiza `CHANGELOG.md` (`[Unreleased]`), los mapas de clases si cambian jerarquías, `.ai/memory/project.md` si cambia el contexto y registra la sesión de trabajo.
6. **Verificar:** Compilación limpia, linters y suite de pruebas en verde.

Detalle del flujo: [`.ai/workflows/spec-driven-development.md`](.ai/workflows/spec-driven-development.md).

## 7. Protocolo de Sesión

- **Inicio:** Lee el contexto obligatorio, confirma el objetivo de la sesión en una frase y verifica `git status`.
- **Cierre:** Crea `.ai/sessions/AAAA-MM-DD-NN-slug.md` desde [`.ai/sessions/_template.md`](.ai/sessions/_template.md), regístralo en [`.ai/sessions/INDEX.md`](.ai/sessions/INDEX.md) y deja un handoff explícito.
- Una sesión = un objetivo principal. Si surgen otros temas, anótalos en el handoff o en `open-questions.md`.

Detalle del protocolo: [`.ai/workflows/session-protocol.md`](.ai/workflows/session-protocol.md).

## 8. Roles de Agentes Disponibles

| Rol | Cuándo usarlo |
| --- | --- |
| **Redactor de specs** | Convertir ideas o requerimientos en especificaciones verificables con criterios Gherkin (`docs/specs/`) |
| **Arquitecto** | Diseño modular entre proyectos, contratos `Core`/`Api.V3`, migraciones y ADRs |
| **Implementador** | Escribir código C#/TS mínimo y enfocado que cumpla una spec `Aceptada` |
| **Ingeniero de pruebas** | Diseñar planes y tests NUnit (`CoreTest`, `DbTest`, `MigrationTest`) y validación API/UI |
| **Revisor** | Revisión crítica de capas, compatibilidad SQLite/PostgreSQL, StyleCop, seguridad y cobertura |
| **Guardián de documentación** | Mantener `CHANGELOG.md`, sesiones, mapas de clases, memoria del producto y trazabilidad |

## 9. Convención de Git

- **Rama base:** `develop` (nunca abrir PRs contra `master`; hacer rebase sobre `develop`, nunca merge).
- **Commits:** Seguir [Conventional Commits](https://www.conventionalcommits.org/es/v1.0.0/) (`feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `chore:`) con asunto en imperativo ≤ 72 caracteres para gobernanza/desarrollo SDD; cuando se preparen PRs upstream para `Radarr/Radarr`, respetar también sus prefijos (`New:` / `Fixed:`) según [`CONTRIBUTING.md`](CONTRIBUTING.md).
- Realizar commits atómicos tras completar y verificar cada hito; no acumular cambios dispersos.

## 10. Definición de Terminado (Definition of Done)

- [ ] La spec afectada está en estado `Implementada` y sus criterios de aceptación (`CA-`) se cumplen.
- [ ] Compilación sin warnings (`TreatWarningsAsErrors`), linters (`yarn lint`, `stylelint`) y tests NUnit en verde (≥80% cobertura en código nuevo).
- [ ] No se rompen las reglas de dependencias entre capas ni la compatibilidad SQLite/PostgreSQL.
- [ ] Textos visibles añadidos en `src/NzbDrone.Core/Localization/Core/en.json` si aplica.
- [ ] `CHANGELOG.md` actualizado en `[Unreleased]`.
- [ ] ADR y mapa de clases actualizados si hubo decisión o cambio estructural; memoria actualizada si cambió el contexto.
- [ ] Resumen de sesión registrado en `.ai/sessions/` e indexado en `.ai/sessions/INDEX.md`.
- [ ] Commit atómico realizado con mensaje descriptivo (o preparado para revisión si el usuario solicitó no commitear).
