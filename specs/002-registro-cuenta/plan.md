# Implementation Plan: Registro de cuenta KynWallet

**Branch**: `feature/registro-roger-contreras` | **Date**: 2026-12-01 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-registro-cuenta/spec.md`

## Summary

Añadir una pantalla de registro accesible y responsive en `/registro` que valida nombre, correo, contraseña, confirmación y aceptación de términos antes de procesar. El repo no contiene backend ni servicio de registro, así que el flujo crea un registro demo solo en memoria para comprobar duplicados durante la sesión; no lo conecta con la autenticación existente. Tras el éxito, navega a `/login` y reutiliza `Alert` para anunciar la confirmación. La implementación conserva React + TypeScript + Vite, las capas existentes y los componentes/tokens de UI. Se incorpora Playwright como dependencia de desarrollo aprobada para pruebas reales de viewport.

## Technical Context

**Language/Version**: TypeScript 5.x (`strict`), Node.js ≥20 para las herramientas.

**Primary Dependencies**: React 19, Vite 8, `@fontsource-variable/inter`; Vitest, Testing Library y axe-core existentes; Playwright Test como dependencia de desarrollo aprobada para pruebas de navegador.

**Storage**: Colección de registros y diagnósticos estructurados en memoria durante la sesión. Sin backend, base de datos, localStorage, sessionStorage ni persistencia tras recarga. Los registros nuevos no se comparten con el adaptador de autenticación.

**Testing**: Vitest 5, React Testing Library, `@testing-library/user-event`, jsdom, `axe-core` mediante `src/test/a11y.ts`, `@vitest/coverage-v8` y Playwright Test para validación de viewport en navegador.

**Target Platform**: Navegadores modernos; anchos de 320 px a escritorio.

**Project Type**: SPA web frontend.

**Performance Goals**: La especificación no establece un objetivo temporal de respuesta; no se introduce un SLO de latencia en este alcance.

**Constraints**: Playwright es la única dependencia nueva aprobada y se limita a desarrollo/pruebas; validación en cliente y caso de uso; WCAG 2.1 AA; pruebas automatizadas de viewport desde 320 px; credenciales y datos del formulario no se persisten ni se incluyen en diagnósticos; autenticación/login permanecen sin cambios.

**Scale/Scope**: Una nueva ruta `/registro`, navegación de éxito a `/login` existente sin cambiar su autenticación, colección de registros y diagnósticos solo en memoria, cinco controles/campos y estados de éxito/error.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio / Regla | Cumplimiento del plan | Estado |
|---|---|---|
| I. TDD | Escribir primero pruebas rojas de validación, caso de uso, gateway, formulario, rutas y pruebas Playwright de viewport; mantener cobertura corporativa ≥80 %. | ✅ |
| II. SOLID | Validación de dominio pura; caso de uso depende del puerto `RegistrationGateway`; adaptador de memoria inyectado desde `main.tsx`; componentes reciben props. | ✅ |
| III. Clean Architecture | `domain` sin React; `application` depende de dominio y puertos; `infrastructure` implementa gateways; `ui` consume el caso de uso. | ✅ |
| IV. DRY/KISS/YAGNI | Reusar `normalizeEmail`, validadores y componentes actuales; History API mínima porque no hay router; Playwright es la única dependencia añadida, justificada por las pruebas de viewport requeridas. | ✅ |
| V. Seguridad | Validar límites, normalizar solo email/nombre, preservar la contraseña durante el intento, descartarla tras confirmar y conservar solo el email normalizado para detectar duplicados; diagnósticos sin PII. El adaptador es demostrativo y solo en memoria, no para datos reales. | ✅ para alcance de demo |
| VI. BRD/ARD | No hay BRD ni ARD identificados para esta feature. | ✅ N/A |
| 7. Dependencias | Playwright Test es la única dependencia nueva aprobada y se limita a desarrollo/pruebas; fijar versión y actualizar lockfile. | ✅ |
| 8.1 TDD y cobertura | Pruebas unitarias/funcionales, a11y y Playwright responsive primero; `npm run verify` y suite de navegador al finalizar. | ✅ |
| 8.2 Convenciones | TypeScript, CSS Modules, ESLint, Prettier y `tsc` existentes. | ✅ |
| 8.3 Documentación | Quickstart, contratos y README se actualizan para distinguir demo efímera de registro real. | ✅ |
| 8.4 Accesibilidad | Reusar errores asociados y Alert; ejecutar axe en estados relevantes, pruebas automatizadas de teclado y revisión manual de foco/contraste en navegador. | ✅ |
| 8.5 Reutilización | Reusar `BrandPanel`, `TextField`, `PasswordField`, `Button`, `Checkbox`, `SocialButton`, `Divider` y `Alert`; añadir solo comportamiento de error requerido al checkbox si hace falta. | ✅ |
| 8.6 Sistema de diseño | Seguir frame Figma y tokens existentes. Conservar variantes de color accesibles documentadas en vez de colores que fallen AA; cualquier ajuste visual distinto de los tokens requiere aprobación de diseño. | ⚠️ aprobación de diseño antes de liberar diferencias |
| 8.7 Observabilidad | Puerto y adaptador local emiten eventos estructurados y contadores efímeros con campos allowlist; sin valores del formulario, PII ni excepciones crudas. | ✅ |
| 9.2 Trazabilidad | Pruebas nombradas por `US`/`FR`/`SC`; cada requisito de la spec se asocia a tareas y pruebas identificables. | ✅ |
| 9.3 Revisión de código | La integración queda bloqueada hasta un PR aprobado por un revisor distinto del autor; la revisión verifica Constitución y pruebas. | ✅ |
| 9.4 Controles | Ejecutar `npm run verify` y `npm run test:e2e` para lint, formato, typecheck, cobertura, build, auditoría, escaneo de secretos y pruebas de navegador. | ✅ |
| 9.5 Verificación en planificación | Esta tabla verifica explícitamente Principios I–VI y los estándares/controles aplicables; no se registran excepciones constitucionales. | ✅ |

**Gate previo a Phase 0**: APROBADO. La única limitación es de producto: este registro en memoria no es un sistema para cuentas reales. La diferencia de contraste se hereda de la política de tokens accesibles del proyecto y requiere aprobación de diseño si modifica la apariencia especificada.

## Project Structure

### Documentation (this feature)

```text
specs/002-registro-cuenta/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── registration-gateway.md
│   ├── registration-telemetry.md
│   └── ui-registration.md
├── checklists/requirements.md
└── tasks.md                 # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
src/
├── App.tsx                  # Rutas mínimas y estado del aviso de éxito
├── main.tsx                 # Inyección de autenticación, registro y diagnósticos
├── domain/
│   ├── registration.ts      # Datos, errores y validación de registro
│   ├── validation.ts        # Reutilizar normalización y límites actuales
│   └── messages.ts          # Mensajes de registro centralizados
├── application/
│   ├── registerAccount.ts   # Caso de uso y validación antes del gateway
│   └── ports/
│       ├── RegistrationGateway.ts
│       └── RegistrationDiagnostics.ts
├── infrastructure/
│   ├── InMemoryRegistrationGateway.ts
│   └── InMemoryRegistrationDiagnostics.ts
├── ui/
│   ├── components/          # Reusar; Checkbox puede exponer error accesible
│   ├── layout/BrandPanel/   # Copy configurable, manteniendo default del login
│   └── features/registration/
│       ├── RegistrationScreen.tsx
│       ├── RegistrationScreen.module.css
│       ├── RegistrationForm.tsx
│       ├── RegistrationForm.module.css
│       └── *.test.ts(x)
├── test/
│   ├── fixtures.ts          # Datos ficticios de registro
│   └── registrationStub.ts  # Gateway/caso de uso controlable en pruebas
├── e2e/
│   └── registration-responsive.spec.ts
└── playwright.config.ts
```

**Structure Decision**: Mantener el proyecto único existente y las pruebas unitarias junto al código. Añadir una feature UI, puertos/adaptadores en las capas actuales y una suite de navegador limitada a responsive; no crear backend.

## Phase 0: Research Findings

Las decisiones y alternativas completas están en [research.md](./research.md). Hallazgos principales:

1. No existe un servicio de registro; el registro demo es efímero y separado del login. La colección solo sirve para confirmar creación y detectar correos duplicados en la sesión; las cuentas `VITE_DEMO_USERS` se excluyen de esa unicidad según la decisión del usuario.
2. No hay router ni notificador. Usar `history.pushState`/`popstate` para `/`, `/login` y `/registro`; reutilizar `Alert` con rol accesible para éxito, error y «Próximamente».
3. El frame Figma `04 · Registro` es el nodo `31:2`, 1440 × 1024, con panel de marca de 620 px y formulario de 400 px. Reutilizar marca/componentes/tokens; ocultar el panel de marca por completo en mobile.
4. Reutilizar reglas email/contraseña actuales, y añadir validaciones de nombre, confirmación, aceptación de términos y email único dentro de la colección de registro.
5. El destino legal no está en el repo y debe entregarlo producto; no inventar una página ni contenido.

## Phase 1: Design

- [data-model.md](./data-model.md) define los datos transitorios, límites, unicidad y transiciones.
- [contracts/registration-gateway.md](./contracts/registration-gateway.md) y [contracts/registration-telemetry.md](./contracts/registration-telemetry.md) definen los puertos de registro y diagnósticos.
- [contracts/ui-registration.md](./contracts/ui-registration.md) define rutas, accesibilidad, estados visibles y responsive.
- [quickstart.md](./quickstart.md) define pruebas automatizadas y comprobaciones manuales.
- Revalidar los criterios de Constitución con los artefactos generados: Playwright es la única dependencia añadida y solo de desarrollo; credenciales y diagnósticos se conservan solo en memoria; los servicios se inyectan por puerto; UI y dominio siguen separados; cobertura y accesibilidad se verifican con herramientas existentes y pruebas de navegador.

## Complexity Tracking

No hay violaciones de arquitectura. Playwright añade cobertura automatizada real de media queries que jsdom no puede proporcionar; su uso se limita a pruebas de desarrollo. La navegación mínima con History API es necesaria porque el repo no contiene un router, y los puertos de registro/diagnóstico siguen la arquitectura existente.

## Open Product Dependency

El enlace «términos y condiciones» necesita el destino oficial aprobado por producto. La feature no debe liberarse con `href="#"` ni con una ruta inexistente.
