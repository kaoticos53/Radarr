# SPEC-0001: Baseline de Arquitectura y Gobernanza SDD para Radarr

| Campo | Valor |
| ----- | ----- |
| **ID** | `SPEC-0001` |
| **Título** | Baseline de Arquitectura y Gobernanza SDD para Radarr |
| **Estado** | `Implementada` |
| **Autor** | Antigravity |
| **Fecha de creación** | 2026-12-13 |
| **Última actualización** | 2026-12-13 |

## 1. Contexto y Objetivos

Dotar al repositorio existente de **Radarr** de toda la documentación estructurada, memoria persistente, reglas de arquitectura, flujos de trabajo y mapas de clases necesarios para continuar el desarrollo mediante **Spec-Driven Development (SDD)** asistido por agentes de IA, sin alterar ningún archivo existente del proyecto.

### En Alcance
- Archivo canónico de gobernanza [`AGENTS.md`](../../AGENTS.md) adaptado al stack y convenciones reales de Radarr.
- Memoria viva del proyecto (`.ai/memory/project.md`, `.ai/memory/open-questions.md`).
- Flujos SDD y protocolo de sesiones (`.ai/workflows/*`, `.ai/sessions/*`).
- Visión general arquitectónica (`docs/architecture/overview.md`) y 5 mapas de clases verificados (`docs/architecture/class-maps/01..05`).
- Registro de decisiones arquitectónicas (`docs/architecture/adr/_template.md`, `ADR-0001`, `ADR-0002`).
- Plantilla de especificaciones (`docs/specs/_template.md`), esta spec baseline (`SPEC-0001`) y `CHANGELOG.md`.

### Fuera de Alcance
- Modificaciones de código fuente C# en `src/` o TypeScript/JS en `frontend/`.
- Alteración de `.editorconfig`, `.gitignore`, `.gitattributes`, `.github/` o scripts de build/test.
- Ejecución automática de `git commit` o cambios de rama.

---

## 2. Requisitos

### Requisitos Funcionales
- `RF-001`: El repositorio debe disponer en raíz de `AGENTS.md` con orden de lectura obligatorio, comandos reales de build/test/frontend, reglas de dependencias y Definition of Done.
- `RF-002`: El directorio `.ai/` debe contener la memoria estable del dominio (`project.md`), preguntas abiertas (`open-questions.md`), flujos (`spec-driven-development.md`, `session-protocol.md`) y el registro de sesión inaugural (`INDEX.md` + `2026-12-13-01-analisis-e-inicializacion-sdd.md`).
- `RF-003`: El directorio `docs/architecture/` debe incluir `overview.md` y 5 mapas de clases en `class-maps/` con diagramas Mermaid validados que cubran Dominio/Datastore, Mensajería/Jobs, `ThingiProvider`, Pipeline Búsqueda/Decisión/Descarga/Importación y Host/HTTP/API V3/Frontend.
- `RF-004`: El directorio `docs/architecture/adr/` y `docs/specs/` deben contar con sus plantillas (`_template.md`) y documentos fundacionales (`ADR-0001`, `ADR-0002`, `SPEC-0001`).
- `RF-005`: El repositorio debe incluir `CHANGELOG.md` en formato Keep a Changelog enlazando a `[SPEC-0001]`, `[ADR-0001]` y `[ADR-0002]`.

### Requisitos No Funcionales y Restricciones
- `RNF-001`: Todos los identificadores de clases, interfaces, proyectos, rutas y comandos documentados deben estar verificados directamente contra el árbol actual del repositorio.
- `RNF-002`: Todos los enlaces relativos Markdown entre los archivos creados deben resolver a archivos existentes y todos los bloques Mermaid deben ser sintácticamente válidos.
- `RNF-003`: La operación debe ser 100% aditiva: cero archivos preexistentes modificados o eliminados en `git status`.

### Reglas de Negocio
- `RN-001`: Regla SDD canónica: ninguna funcionalidad nueva se implementa sin una especificación en estado `Aceptada` en `docs/specs/`.
- `RN-002`: Toda evolución debe respetar la inversión de dependencias de `src/Radarr.sln` y la compatibilidad dual SQLite/PostgreSQL.
- `RN-003`: `src/NzbDrone.Core/Localization/en.json` es la única fuente de traducción editable en Git.
- `RN-004`: Documentación y specs en español; identificadores de código y textos técnicos en inglés original.

---

## 3. Criterios de Aceptación (Gherkin)

- `CA-001`: **Completitud de la estructura SDD**
  - **Dado** el repositorio Radarr en su rama `develop`.
  - **Cuando** se inspeccionan la raíz, `.ai/` y `docs/`.
  - **Entonces** existen los 21 archivos de gobernanza, memoria, flujos, sesiones, mapas de clases, ADRs, specs y changelog con contenido no vacío.

- `CA-002`: **Preservación intacta del código base**
  - **Dado** el estado previo limpio del repositorio.
  - **Cuando** se ejecuta `git status --short` tras la creación de archivos.
  - **Entonces** solo aparecen archivos nuevos (`?? AGENTS.md`, `?? CHANGELOG.md`, `?? .ai/`, `?? docs/`) y ningún archivo existente de Radarr resulta modificado ni eliminado.

- `CA-003`: **Integridad de enlaces y diagramas**
  - **Dado** los archivos Markdown generados.
  - **Cuando** se validan los enlaces relativos locales y los bloques `mermaid`.
  - **Entonces** el 100% de los enlaces apunta a rutas válidas en disco y todos los diagramas Mermaid están correctamente cerrados y libres de errores sintácticos conocidos.

- `CA-004`: **Fidelidad arquitectónica verificada**
  - **Dado** el código fuente actual de `src/` y `frontend/`.
  - **Cuando** se contrastan proyectos, tablas de `TableMapping.cs`, interfaces `ThingiProvider`, especificaciones de `DecisionEngine`/`MovieImport` y controladores `Radarr.Api.V3`.
  - **Entonces** cada símbolo citado en `overview.md` y `class-maps/01..05.md` coincide exactamente con el código fuente del repositorio.

---

## 4. Trazabilidad Requisito -> Criterio -> Prueba

| Requisito | Criterio de Aceptación | Verificación / Prueba |
| --------- | ---------------------- | --------------------- |
| `RF-001..RF-005` | `CA-001` | Comprobación de existencia y tamaño de los 21 archivos creados |
| `RNF-003` | `CA-002` | `git status --short` sin archivos modificados ni eliminados |
| `RNF-002` | `CA-003` | Script de verificación de enlaces relativos y bloques Mermaid |
| `RNF-001`, `RN-001..RN-004` | `CA-004` | Contraste directo con `src/Radarr.sln`, `TableMapping.cs`, `Directory.Build.props`, `Bootstrap.cs` y `App.tsx` |

---

## 5. Checklist de Implementación

- [x] `AGENTS.md` creado en raíz adaptado a Radarr.
- [x] `.ai/memory/project.md` y `.ai/memory/open-questions.md` creados.
- [x] `.ai/workflows/` y `.ai/sessions/` creados e indexados.
- [x] `docs/architecture/overview.md` y 5 mapas en `docs/architecture/class-maps/` creados.
- [x] `docs/architecture/adr/` (`_template.md`, `0001`, `0002`) y `docs/specs/` (`_template.md`, `0001`) creados.
- [x] `CHANGELOG.md` inicializado en `[Unreleased]`.
- [x] Verificación de integridad Git, enlaces y diagramas Mermaid completada.
