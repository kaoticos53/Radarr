# Protocolo de Sesión

Una **sesión** es una unidad de trabajo acotada a un objetivo principal único, realizada por un agente o desarrollador. Al cerrarse, se genera un resumen para que la siguiente sesión continúe sin reconstruir contexto a ciegas.

## 1. Nomenclatura de Archivo

```text
.ai/sessions/AAAA-MM-DD-NN-slug.md
```
- `AAAA-MM-DD`: Fecha de inicio.
- `NN`: Número de orden en el día (`01`, `02`...).
- `slug`: Breve descripción en minúsculas separada por guiones (ej. `01-analisis-e-inicializacion-sdd.md`).

## 2. Protocolo de Inicio de Sesión

1. Lee [`AGENTS.md`](../../AGENTS.md).
2. Lee [`.ai/memory/project.md`](../memory/project.md) y [`.ai/memory/open-questions.md`](../memory/open-questions.md).
3. Lee el último resumen registrado en [`.ai/sessions/INDEX.md`](../sessions/INDEX.md).
4. Consulta [`docs/architecture/overview.md`](../../docs/architecture/overview.md) y el mapa de clases relevante en [`docs/architecture/class-maps/README.md`](../../docs/architecture/class-maps/README.md).
5. Lee la spec afectada en `docs/specs/` y los ADRs vinculados.
6. Confirma el objetivo y criterio de éxito en una sola frase antes de tocar código.
7. Revisa el estado del control de versiones (`git status`, rama actual basada en `develop`).

## 3. Durante la Sesión

- Mantén el foco estricto en el objetivo de la sesión.
- Si surgen tareas colaterales, anótalas en el handoff o abre una pregunta en `.ai/memory/open-questions.md`.
- No silencies ni omitas tests fallidos ni advertencias del compilador (`TreatWarningsAsErrors=true`).
- Respeta la regla de no editar archivos de localización distintos de `src/NzbDrone.Core/Localization/en.json`.

## 4. Protocolo de Cierre de Sesión

1. **Verificación:** Ejecuta la compilación .NET (`dotnet msbuild`), las pruebas NUnit relevantes (`dotnet test` o `./test.sh`) y los linters frontend (`yarn lint`, `yarn stylelint-windows` / `stylelint-linux`) si hubo cambios en UI.
2. **Registro de Sesión:** Crea el archivo `.ai/sessions/AAAA-MM-DD-NN-slug.md` usando [`_template.md`](../sessions/_template.md).
3. **Indexación:** Añade la fila correspondiente en la parte superior de [`.ai/sessions/INDEX.md`](../sessions/INDEX.md).
4. **Changelog:** Actualiza [`CHANGELOG.md`](../../CHANGELOG.md) bajo `[Unreleased]` si hubo entrega de funcionalidad, fix o documentación relevante.
5. **Handoff:** Deja explícita la siguiente acción inmediata (archivo exacto y condición de terminado).
6. **Commit:** Realiza el commit atómico (o deja preparado el mensaje sugerido si la sesión no debía commitear).
