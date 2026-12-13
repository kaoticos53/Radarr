# SPEC-{{NUMBER}}: {{TITLE}}

| Campo | Valor |
| ----- | ----- |
| **ID** | `SPEC-{{NUMBER}}` |
| **Título** | {{TITLE}} |
| **Estado** | `Borrador` / `En revisión` / `Aceptada` / `En implementación` / `Implementada` / `Obsoleta` |
| **Autor** | {{AUTHOR}} |
| **Fecha de creación** | {{DATE}} |
| **Última actualización** | {{DATE}} |

## 1. Contexto y Objetivos

Describe el problema que resuelve esta especificación y la motivación técnica/funcional dentro de Radarr.

### En Alcance
- Funcionalidad o capacidad principal incluida.

### Fuera de Alcance
- Aspectos deliberadamente excluidos para futuras fases.

---

## 2. Requisitos

### Requisitos Funcionales
- `RF-001`: {{RF_DESCRIPTION}}
- `RF-002`: {{RF_DESCRIPTION}}

### Requisitos No Funcionales y Restricciones
- `RNF-001`: Rendimiento, seguridad, compatibilidad SQLite/PostgreSQL, cumplimiento de `TreatWarningsAsErrors` o cobertura NUnit ≥80%.

### Reglas de Negocio
- `RN-001`: Invariante o regla que el dominio debe garantizar incondicionalmente.

---

## 3. Criterios de Aceptación (Gherkin)

- `CA-001`: **Escenario principal exitoso**
  - **Dado** un estado inicial válido del sistema.
  - **Cuando** se ejecuta la acción del caso de uso.
  - **Entonces** se produce el resultado esperado y se persiste/notifica el cambio.

- `CA-002`: **Validación de error o caso borde**
  - **Dado** una entrada inválida o un estado conflictivo.
  - **Cuando** se invoca la operación.
  - **Entonces** se rechaza con un error tipado descriptivo sin efectos secundarios.

---

## 4. Trazabilidad Requisito -> Criterio -> Prueba

| Requisito | Criterio de Aceptación | Prueba Automatizada |
| --------- | ---------------------- | ------------------- |
| `RF-001`  | `CA-001`               | `{{TEST_NAME}}`     |
| `RN-001`  | `CA-002`               | `{{TEST_NAME}}`     |

---

## 5. Checklist de Implementación (Radarr)

- [ ] Modelo de dominio, especificaciones y reglas invariantes en `NzbDrone.Core` (`RN-001`).
- [ ] Mapeo en `TableMapping.cs` y migración `NzbDroneMigrationBase` compatible con SQLite y PostgreSQL (si aplica).
- [ ] Eventos (`IEvent`) y comandos (`Command` / `IExecute<T>`) registrados (si aplica).
- [ ] Endpoints en `Radarr.Api.V3` y validadores `ResourceValidator` integrados (si aplica).
- [ ] Frontend (`frontend/src`) y claves en `src/NzbDrone.Core/Localization/en.json` actualizados (si aplica).
- [ ] Pruebas unitarias y/o integración NUnit (`CoreTest`, `DbTest`, `MigrationTest`, `Api.Test`) en verde (≥80% cobertura en código nuevo).
- [ ] Linters (`yarn lint`, `yarn stylelint-windows`) y build sin warnings (`TreatWarningsAsErrors`).
- [ ] Mapa de clases afectado, `CHANGELOG.md` (`[Unreleased]`) y sesión en `.ai/sessions/` actualizados.
