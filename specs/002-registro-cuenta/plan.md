# Implementation Plan: Registro de cuenta KynWallet

**Branch**: `feature/registro-roger-contreras` | **Date**: 2026-12-01 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-registro-cuenta/spec.md`

## Summary

Añadir una pantalla de registro accesible y responsive en `/registro` que valida nombre, correo, contraseña, confirmación y aceptación de términos antes de procesar. El repo no contiene backend ni servicio de registro, así que, según la decisión del usuario, el flujo crea una cuenta demo solo en memoria, disponible durante la sesión actual y eliminada al recargar. Tras el éxito, navega a `/login` y reutiliza `Alert` para anunciar la confirmación. La implementación conserva React + TypeScript + Vite, las capas existentes y los componentes/tokens de UI; no agrega dependencias.

## Technical Context

**Language/Version**: TypeScript 5.x (`strict`), Node.js ≥20 para las herramientas.

**Primary Dependencies**: React 19, Vite 8, `@fontsource-variable/inter`; dependencias existentes de testing. Sin dependencias nuevas.

**Storage**: Colección de cuentas en memoria compartida durante la sesión. Sin backend, base de datos, localStorage, sessionStorage ni persistencia tras recarga.

**Testing**: Vitest 5, React Testing Library, `@testing-library/user-event`, jsdom, `axe-core` mediante `src/test/a11y.ts` y `@vitest/coverage-v8`.

**Target Platform**: Navegadores modernos; anchos de 320 px a escritorio.

**Project Type**: SPA web frontend.

**Performance Goals**: Validación inmediata; respuesta de la demo sin red externa y resultado visible en menos de 2 s (SC-002).

**Constraints**: Sin nueva dependencia; validación en cliente y caso de uso; WCAG 2.1 AA; sin scroll horizontal desde 320 px; credenciales no persistidas ni registradas; respetar funcionalidad actual de login, excepto el soporte mínimo para autenticar en memoria una cuenta recién creada durante la sesión.

**Scale/Scope**: Una nueva ruta `/registro`, integración con `/login` existente, registro de sesión en memoria, cinco controles/campos y estados de éxito/error.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio / Regla | Cumplimiento del plan | Estado |
|---|---|---|
| I. TDD | Escribir primero pruebas rojas de validación, caso de uso, gateway, formulario y rutas; mantener cobertura corporativa ≥80 %. | ✅ |
| II. SOLID | Validación de dominio pura; caso de uso depende del puerto `RegistrationGateway`; adaptador de memoria inyectado desde `main.tsx`; componentes reciben props. | ✅ |
| III. Clean Architecture | `domain` sin React; `application` depende de dominio y puertos; `infrastructure` implementa gateways; `ui` consume el caso de uso. | ✅ |
| IV. DRY/KISS/YAGNI | Reusar `normalizeEmail`, validadores y componentes actuales; History API mínima porque no hay router; sin estado global, formulario library ni dependencias nuevas. | ✅ |
| V. Seguridad | Validar límites, normalizar solo email/nombre, preservar contraseña, no persistirla ni registrarla; errores genéricos. El adaptador es demostrativo y solo en memoria, no para datos reales. | ✅ para alcance de demo |
| VI. BRD/ARD | No hay BRD ni ARD identificados para esta feature. | ✅ N/A |
| 7. Dependencias | Se conserva el manifiesto y lockfile; no se añaden paquetes. | ✅ |
| 8.1 TDD y cobertura | Pruebas unitarias/funcionales y a11y junto al código; `npm run verify` al finalizar. | ✅ |
| 8.2 Convenciones | TypeScript, CSS Modules, ESLint, Prettier y `tsc` existentes. | ✅ |
| 8.3 Documentación | Quickstart, contratos y README se actualizan para distinguir demo efímera de registro real. | ✅ |
| 8.4 Accesibilidad | Reusar errores asociados y Alert; probar axe y teclado; revisar contraste de los tokens activos. | ✅ |
| 8.5 Reutilización | Reusar `BrandPanel`, `TextField`, `PasswordField`, `Button`, `Checkbox`, `SocialButton`, `Divider` y `Alert`; añadir solo comportamiento de error requerido al checkbox si hace falta. | ✅ |
| 8.6 Sistema de diseño | Seguir frame Figma y tokens existentes. Conservar variantes de color accesibles documentadas en vez de colores que fallen AA; cualquier ajuste visual distinto de los tokens requiere aprobación de diseño. | ⚠️ aprobación de diseño antes de liberar diferencias |
| 8.7 Observabilidad | No registrar datos del registro; los fallos se comunican con resultado seguro. No se añaden métricas que puedan contener PII. | ✅ |
| 9.2 Trazabilidad | Pruebas nombradas por `US`/`FR`; cada requisito de la spec enlazado desde tareas futuras. | ✅ |
| 9.4 Controles | Ejecutar lint, formato, typecheck, cobertura, build, auditoría y escaneo de secretos con `npm run verify`. | ✅ |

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
│   └── ui-registration.md
├── checklists/requirements.md
└── tasks.md                 # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
src/
├── App.tsx                  # Rutas mínimas y estado del aviso de éxito
├── main.tsx                 # Inyección de authenticate/register y registro de cuentas demo
├── domain/
│   ├── registration.ts      # Datos, errores y validación de registro
│   ├── validation.ts        # Reutilizar normalización y límites actuales
│   └── messages.ts          # Mensajes de registro centralizados
├── application/
│   ├── registerAccount.ts   # Caso de uso y validación antes del gateway
│   └── ports/RegistrationGateway.ts
├── infrastructure/
│   └── InMemoryRegistrationGateway.ts
├── ui/
│   ├── components/          # Reusar; Checkbox puede exponer error accesible
│   ├── layout/BrandPanel/   # Copy configurable, manteniendo default del login
│   └── features/registration/
│       ├── RegistrationScreen.tsx
│       ├── RegistrationScreen.module.css
│       ├── RegistrationForm.tsx
│       ├── RegistrationForm.module.css
│       └── *.test.ts(x)
└── test/
    ├── fixtures.ts          # Datos ficticios de registro
    └── registrationStub.ts  # Gateway/caso de uso controlable en pruebas
```

**Structure Decision**: Mantener el proyecto único existente y sus pruebas junto al código. Añadir una feature UI y un puerto/caso de uso/adaptador en las capas actuales; no crear carpetas de backend, `tests/` separado ni paquete adicional.

## Phase 0: Research Findings

Las decisiones y alternativas completas están en [research.md](./research.md). Hallazgos principales:

1. No existe un servicio de registro; el usuario eligió demo efímera en memoria. Se comparte la lista runtime con el login para permitir usar la cuenta creada en la misma sesión.
2. No hay router ni notificador. Usar `history.pushState`/`popstate` para `/`, `/login` y `/registro`; reutilizar `Alert` con rol accesible para éxito, error y «Próximamente».
3. El frame Figma `04 · Registro` es el nodo `31:2`, 1440 × 1024, con panel de marca de 620 px y formulario de 400 px. Reutilizar marca/componentes/tokens; ocultar el panel de marca por completo en mobile.
4. Reutilizar reglas email/contraseña actuales, y añadir validaciones de nombre, confirmación, aceptación de términos y email único.
5. El destino legal no está en el repo y debe entregarlo producto; no inventar una página ni contenido.

## Phase 1: Design

- [data-model.md](./data-model.md) define los datos transitorios, límites, unicidad y transiciones.
- [contracts/registration-gateway.md](./contracts/registration-gateway.md) define resultados y obligaciones del adaptador.
- [contracts/ui-registration.md](./contracts/ui-registration.md) define rutas, accesibilidad, estados visibles y responsive.
- [quickstart.md](./quickstart.md) define pruebas automatizadas y comprobaciones manuales.
- Revalidar los criterios de Constitución con los artefactos generados: no se agregan librerías; las credenciales se conservan solo en memoria; los servicios se inyectan por puerto; UI y dominio siguen separados; la cobertura/accesibilidad se verifica con herramientas existentes.

## Complexity Tracking

No hay violaciones de arquitectura ni dependencias adicionales. La navegación mínima con History API es necesaria porque el repo no contiene un router, y `RegistrationGateway` sigue el patrón existente de `AuthGateway`.

## Open Product Dependency

El enlace «términos y condiciones» necesita el destino oficial aprobado por producto. La feature no debe liberarse con `href="#"` ni con una ruta inexistente.
