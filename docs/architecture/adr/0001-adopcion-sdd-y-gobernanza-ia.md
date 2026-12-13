# ADR-0001: Adopción de Spec-Driven Development (SDD) y Gobernanza IA en Radarr

| Campo | Valor |
| ----- | ----- |
| **Fecha** | 2026-12-13 |
| **Estado** | Aceptado |
| **Decisores** | Equipo / Usuario solicitante + Antigravity |

## Contexto

Radarr es un repositorio maduro y extenso (25 proyectos en `src/Radarr.sln`, 49 módulos de dominio en `src/NzbDrone.Core`, 141 migraciones de base de datos, API V3 y un frontend React/TypeScript). Sin una capa explícita de gobernanza, memoria persistente y mapas estructurales, los agentes de IA y nuevos colaboradores necesitan re-explorar miles de archivos en cada sesión y corren el riesgo de introducir abstracciones incompatibles o cambios sin trazabilidad.

Adicionalmente, el repositorio ya cuenta con pipelines (`azure-pipelines.yml`), configuraciones de estilo (`.editorconfig`, `src/Directory.Build.props`, ESLint/Stylelint) y flujo de contribución (`CONTRIBUTING.md`) que no deben alterarse.

## Decisión

Adoptar **Spec-Driven Development (SDD)** de forma **estrictamente aditiva**, incorporando:
1. `AGENTS.md` en la raíz como contrato canónico y orden de lectura obligatorio.
2. `.ai/memory/` (`project.md`, `open-questions.md`), `.ai/workflows/` (`spec-driven-development.md`, `session-protocol.md`) y `.ai/sessions/` (`_template.md`, `INDEX.md`).
3. `docs/architecture/overview.md`, `docs/architecture/class-maps/` (5 mapas temáticos verificados contra el código real) y `docs/architecture/adr/`.
4. `docs/specs/` con identificadores estables (`RF-`, `RNF-`, `RN-`, `CA-`) y `CHANGELOG.md`.

Ningún archivo existente de código fuente, build, estilo o CI de Radarr es modificado por esta infraestructura.

## Consecuencias

### Positivas
- Cualquier agente recupera el contexto arquitectónico y las reglas de negocio invariantes en minutos siguiendo `AGENTS.md`.
- Toda funcionalidad nueva parte de una especificación `Aceptada` con criterios Gherkin verificables y trazabilidad hacia pruebas NUnit/UI.
- Se mantiene compatibilidad del 100% con la rama `develop` y los scripts oficiales (`build.sh`, `test.sh`, `docs.sh`).

### Negativas / Compromisos (Trade-offs)
- Requiere disciplina de cierre de sesión (actualizar sesión, `CHANGELOG.md` y mapas de clases si cambian jerarquías).
- Añade documentación viva que debe mantenerse sincronizada con el código.

## Alternativas Consideradas

1. **Documentación informal en `README.md` o wikis externas:** Descartada porque los agentes no la consultan automáticamente al inicio de cada sesión ni ofrece trazabilidad `RF -> CA -> Test`.
2. **Refactorizar el código de Radarr a una plantilla nueva de Clean Architecture:** Descartada por ser destructiva, innecesaria e incompatible con el proyecto real de Radarr.
