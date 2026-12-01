---
description: "Tareas de implementación para el registro de cuenta KynWallet"
---

# Tasks: Registro de cuenta KynWallet

**Input**: Documentos de diseño en `/specs/002-registro-cuenta/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Tests**: Obligatorios por TDD (Constitución I) y solicitados expresamente; cada prueba se escribe primero y se confirma que falla antes de implementar el comportamiento. Playwright es la única dependencia nueva aprobada y se limita a pruebas de navegador.

**Organization**: Tareas agrupadas por historia de usuario para mantener cada incremento comprobable.

## Formato

`- [ ] T### [P?] [US#?] Descripción con rutas de archivo`

- `[P]` indica que la tarea puede ejecutarse en paralelo con las otras tareas marcadas en su grupo.
- `[US#]` enlaza la tarea con una historia de la especificación; no se usa en Setup, Foundational ni Polish.
- Toda tarea incluye la ruta concreta de sus archivos de código o documentación.

## Phase 1: Setup

**Purpose**: Preparar datos ficticios reutilizables para pruebas, sin alterar la aplicación.

- [X] T001 [P] Añadir `TEST_REGISTRATION` con correo `.test` y valores ficticios al fixture compartido en `src/test/fixtures.ts`; no usar credenciales reales ni incluirlas en producción.

---

## Phase 2: Foundational

**Purpose**: Implementar la fuente única de validación que bloquea cualquier registro inválido antes de que las historias de UI o servicio puedan completarse.

- [X] T002 [P] Escribir pruebas unitarias rojas para campos requeridos, formato y límites, normalización de correo, confirmación y aceptación de términos en `src/domain/registration.test.ts`; cubrir los escenarios FR-004–FR-009 y FR-020.
- [X] T003 Implementar `RegistrationFormData`, `RegistrationErrors` y `validateRegistration` en `src/domain/registration.ts`, y centralizar los textos necesarios en `src/domain/messages.ts`. Aplicar las definiciones canónicas de [data-model.md](./data-model.md): `RegistrationFormData.fullName`, `RegistrationFormData.email`, `RegistrationFormData.password`, `RegistrationFormData.confirmPassword` y `RegistrationFormData.acceptedTerms`; reutilizar los validadores y límites existentes, sin duplicar constantes.

**Checkpoint**: validación pura disponible y probada; ningún caso de uso debe enviar datos inválidos al gateway.

---

## Phase 3: User Story 1 - Crear una cuenta nueva (Priority: P1) 🎯 MVP

**Goal**: Crear una cuenta demo solo en memoria con datos válidos y navegar a `/login` con confirmación accesible.

**Independent Test**: Desde `/registro`, enviar datos válidos y términos aceptados; confirmar una sola creación, estado de carga y llegada a `/login` con aviso de éxito. Verificar que la autenticación existente conserva su comportamiento y que el registro no habilita credenciales nuevas para login.

### Tests for User Story 1

> Escribir primero y confirmar que fallan antes de implementar el caso de uso, gateway, pantalla o navegación.

- [X] T004 [P] [US1] Escribir pruebas de `registerAccount` para validar el envío válido, impedir llamadas al gateway si el dominio devuelve errores y mapear el resultado del puerto en `src/application/registerAccount.test.ts`.
- [X] T005 [P] [US1] Escribir pruebas contractuales del adaptador para creación, email duplicado normalizado dentro de la colección de registro, exclusión de `VITE_DEMO_USERS`, separación de `InMemoryAuthGateway`, ausencia de persistencia y descarte de nombre/contraseña en `src/infrastructure/InMemoryRegistrationGateway.test.ts`; usar `RegistrationRecord.email` según [data-model.md](./data-model.md).
- [X] T006 [P] [US1] Escribir prueba funcional de envío válido, botón ocupado y prevención de doble envío en `src/ui/features/registration/RegistrationForm.test.tsx`, usando `TEST_REGISTRATION`.
- [X] T007 [P] [US1] Escribir pruebas de integración de `/registro`, redirección a `/login`, aviso de éxito accesible, auditoría `expectNoA11yViolations` del estado de éxito y comportamiento de autenticación sin cambios en `src/App.test.tsx`; preservar la ruta `/` como login.

### Implementation for User Story 1

- [X] T008 [US1] Crear el puerto `RegistrationGateway` y el caso de uso `registerAccount` en `src/application/ports/RegistrationGateway.ts` y `src/application/registerAccount.ts`; validar antes de invocar el puerto, y convertir resultados de gateway en `RegisterAccountResult`.
- [X] T009 [US1] Implementar `InMemoryRegistrationGateway` en `src/infrastructure/InMemoryRegistrationGateway.ts`: añadir solo el correo normalizado a una colección separada de sesión, descartar nombre y contraseña y rechazar correos previos del mismo flujo tras `normalizeEmail`; no consultar ni modificar la colección de autenticación. Respetar en [data-model.md](./data-model.md) el campo `RegistrationRecord.email`.
- [X] T010 [US1] Crear `RegistrationScreen` y el flujo de éxito de `RegistrationForm` en `src/ui/features/registration/RegistrationScreen.tsx`, `src/ui/features/registration/RegistrationScreen.module.css`, `src/ui/features/registration/RegistrationForm.tsx` y `src/ui/features/registration/RegistrationForm.module.css`; reutilizar `TextField`, `PasswordField`, `Button`, `Checkbox`, `SocialButton`, `Divider`, `Alert` y `BrandPanel`, manteniendo el copy de login por defecto. Representar los campos según `RegistrationFormData.fullName`, `.email`, `.password`, `.confirmPassword` y `.acceptedTerms` de [data-model.md](./data-model.md).
- [X] T011 [US1] Conectar el caso de uso y la navegación en `src/main.tsx` y `src/App.tsx`: mostrar login en `/` y `/login`, registro en `/registro`, manejar `pushState`/`popstate` y pasar el aviso de éxito a login. No modificar `src/infrastructure/InMemoryAuthGateway.ts` ni permitir autenticar cuentas creadas por el registro.

**Checkpoint**: la historia P1 completa funciona por sí sola con cuenta en memoria y ruta de éxito.

---

## Phase 4: User Story 2 - Corregir datos inválidos o incompletos (Priority: P1)

**Goal**: Mostrar errores inline, accesibles y corregibles, sin enviar datos inválidos ni aceptar un correo duplicado.

**Independent Test**: Enviar el formulario vacío y variantes inválidas; verificar errores por campo/checkbox, asociaciones accesibles, cero llamadas al gateway y retirada del error al corregir cada dato.

### Tests for User Story 2

> Añadir pruebas antes del comportamiento de validación visible.

- [X] T012 [P] [US2] Añadir pruebas funcionales en `src/ui/features/registration/RegistrationForm.test.tsx` para errores inline de nombre, correo, contraseña, confirmación y términos; probar blur, envío, corrección, foco, correo duplicado, recorrido completo con teclado y `expectNoA11yViolations` para estados inicial, inválido y corregido.
- [X] T013 [P] [US2] Añadir pruebas para el estado inválido del checkbox, etiqueta y mensaje asociado accesiblemente en `src/ui/components/Checkbox/Checkbox.test.tsx`.

### Implementation for User Story 2

- [X] T014 [US2] Extender `Checkbox` en `src/ui/components/Checkbox/Checkbox.tsx` y `src/ui/components/Checkbox/Checkbox.module.css` con error opcional, `aria-invalid` y asociación `aria-describedby`, sin cambiar el comportamiento de sus consumidores actuales.
- [X] T015 [US2] Conectar `validateRegistration` con blur, envío y corrección de campos en `src/ui/features/registration/RegistrationForm.tsx` y `src/ui/features/registration/RegistrationForm.module.css`; mostrar el conflicto de email duplicado inline y mover el foco al primer error. Usar `RegistrationFormData.fullName`, `.email`, `.password`, `.confirmPassword` y `.acceptedTerms` de [data-model.md](./data-model.md) como fuente canónica.

**Checkpoint**: todas las reglas de validación se muestran inline y bloquean la creación hasta corregirse.

---

## Phase 5: User Story 3 - Recuperarse de un error al crear la cuenta (Priority: P2)

**Goal**: Informar fallos inesperados sin revelar detalles, conservar el formulario y permitir reintentar.

**Independent Test**: Simular una promesa rechazada o resultado `unavailable`; comprobar alerta general, datos del formulario conservados, ausencia de navegación y posibilidad de reintento.

### Tests for User Story 3

- [X] T016 [US3] Escribir pruebas rojas de fallo inesperado, mensaje genérico, permanencia en `/registro`, retención de datos, reintento y `expectNoA11yViolations` del error general en `src/ui/features/registration/RegistrationForm.test.tsx` y `src/application/registerAccount.test.ts`.

### Implementation for User Story 3

- [X] T017 [US3] Manejar excepciones del gateway como resultado `unavailable` en `src/application/registerAccount.ts` y presentar el `Alert` de error, conservar valores y reactivar el botón en `src/ui/features/registration/RegistrationForm.tsx`; no exponer detalles técnicos ni datos sensibles.

**Checkpoint**: un error no se presenta como éxito y el usuario puede reintentar sin perder el contexto.

---

## Phase 6: User Story 4 - Navegar a inicio de sesión o conocer las opciones sociales (Priority: P2)

**Goal**: Habilitar el enlace de login y comunicar que Google y Apple aún no están disponibles.

**Independent Test**: Activar el enlace y verificar `/login`; activar Google y Apple y verificar el anuncio «Próximamente» sin autenticación externa.

### Tests for User Story 4

- [X] T018 [P] [US4] Añadir prueba de activación del enlace «¿Ya tienes cuenta? Inicia sesión», navegación a `/login` y comportamiento atrás/adelante en `src/App.test.tsx`.
- [X] T019 [P] [US4] Añadir pruebas para los botones Google y Apple, el texto exacto «Próximamente» y el rol accesible `status` en `src/ui/features/registration/RegistrationForm.test.tsx`.

### Implementation for User Story 4

- [X] T020 [US4] Conectar el enlace del footer al callback de navegación SPA y los botones sociales a `Alert` informativo en `src/ui/features/registration/RegistrationForm.tsx` y `src/App.tsx`; no añadir proveedores ni modificar la lógica de login.

**Checkpoint**: los enlaces y opciones sociales visibles responden según el alcance sin iniciar autenticación no implementada.

---

## Phase 7: User Story 5 - Usar el formulario en desktop y mobile (Priority: P3)

**Goal**: Alinear la pantalla con el diseño Figma y mantener el formulario usable desde 320 px.

**Independent Test**: Comparar la pantalla con Figma a 1440 × 1024 y probar 320, 768 y 960 px; mobile debe mostrar solo el formulario, desktop los dos paneles y ningún tamaño debe tener scroll horizontal.

### Responsive and visual verification

- [X] T021 [US5] Añadir Playwright Test como dependencia de desarrollo fijada y script `test:e2e` en `package.json`/`package-lock.json`; crear `playwright.config.ts` y pruebas rojas de 320, 768, 960 y 1440 px en `e2e/registration-responsive.spec.ts` para paneles visibles, ausencia de desbordamiento y recorrido por teclado antes de ajustar CSS.
- [X] T022 [US5] Ajustar `src/ui/features/registration/RegistrationScreen.module.css` y, si hace falta, `src/ui/layout/BrandPanel/BrandPanel.module.css` para ocultar completamente la marca en mobile, mantener el formulario dentro del viewport y formar dos paneles en desktop; verificar que fallen correctamente las pruebas de T021 antes de aplicar los estilos.
- [ ] T023 [US5] Ejecutar las pruebas Playwright y verificar visualmente contra el frame Figma [04 · Registro, nodo `31:2`](https://www.figma.com/design/m3kHZOmuMieJu7QvQwBxaD/Billetera-Virtual---Prototipos--Copy-?node-id=31-2) (1440 × 1024); revisar copy, jerarquía, dimensiones, tipografía, espaciado, tarjeta, campos, acciones, recorrido por teclado, foco y contraste, y registrar resultados en `specs/002-registro-cuenta/quickstart.md`. Pendiente: no se autorizó abrir la app en el navegador; Playwright responsive sí pasó.

**Checkpoint**: layout mobile/desktop validado en navegador y comparado con el frame de referencia.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Cerrar dependencias de producto, documentación y verificaciones corporativas.

- [ ] T024 [P] Obtener del responsable de producto la URL oficial de términos y conectarla al enlace de `src/ui/features/registration/RegistrationForm.tsx`; comprobar que no queda `href="#"` ni una ruta inexistente. Bloqueada: el usuario confirmó que la URL sigue pendiente.
- [ ] T025 [P] Solicitar aprobación del responsable de diseño para cualquier diferencia de color necesaria para WCAG AA y documentar la decisión en `specs/002-registro-cuenta/research.md`; mantener los tokens accesibles existentes.
- [X] T026 Actualizar `README.md` y `specs/002-registro-cuenta/quickstart.md` con `/registro`, navegación, pruebas, la separación respecto a autenticación y advertencia de que los registros/diagnósticos son efímeros y solo ficticios.
- [X] T027 Escribir primero pruebas rojas de `RegistrationDiagnostics` para el evento estructurado, `getSnapshot()`, contadores, máximo de 100 eventos y ausencia de datos sensibles (FR-013, SC-006–SC-007) en `src/infrastructure/InMemoryRegistrationDiagnostics.test.ts`; luego implementar el puerto `src/application/ports/RegistrationDiagnostics.ts` y el adaptador `src/infrastructure/InMemoryRegistrationDiagnostics.ts`, inyectarlos desde `src/main.tsx` y registrar solo resultado/código permitido desde `src/application/registerAccount.ts`, sin `console`, red ni persistencia, según [registration-telemetry.md](./contracts/registration-telemetry.md).
- [ ] T028 Ejecutar `npm run verify` y `npm run test:e2e` desde la raíz; resolver fallos de lint, formato, tipos, cobertura, build, dependencias, licencias o secretos y comprobar que los diagnósticos no exponen valores del formulario en `src/`. Pendiente por hallazgos preexistentes: formato de `.github/skills/*.md` y 22 vulnerabilidades auditadas (1 crítica, 1 alta).
- [ ] T029 Obtener aprobación de un revisor distinto del autor para el PR, comprobar la Constitución y los controles requeridos, y registrar el enlace y resultado de la revisión en `specs/002-registro-cuenta/tasks.md`.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: T001 es independiente; puede ejecutarse en paralelo con T002.
- **Foundational (Phase 2)**: T002 y T003 establecen y prueban la validación; T003 depende de T002 y bloquea las historias.
- **User Story 1 (Phase 3)**: depende de T001 y T003. Las pruebas T004–T007 pueden escribirse en paralelo; las implementaciones avanzan T008 → T009 → T010 → T011, respetando dependencias de gateway, UI y composición.
- **User Story 2 (Phase 4)**: depende de US1 porque amplía el formulario funcional; T012 y T013 son paralelas, luego T014 precede a T015.
- **User Story 3 (Phase 5)**: depende de US2 para añadir el error de servicio y reintento sobre el formulario validado.
- **User Story 4 (Phase 6)**: depende de US3 para evitar conflictos en `RegistrationForm.tsx`; T018 y T019 son pruebas paralelizables.
- **User Story 5 (Phase 7)**: depende de US4 para verificar el diseño final ya interactivo; T021 configura Playwright y escribe pruebas rojas antes de T022; T023 ejecuta las pruebas y la revisión manual.
- **Polish (Phase 8)**: T024 y T025 pueden avanzar en paralelo; T026 actualiza documentación; T027 añade pruebas y diagnósticos; T028 ejecuta verificaciones; T029 exige revisión independiente antes de integrar.

### User Story Dependencies

```text
Foundational → US1 → US2 → US3 → US4 → US5 → Polish
```

La secuencia entre historias refleja que comparten `RegistrationForm.tsx`, el shell de rutas y el layout. No se recomienda desarrollar esas historias simultáneamente sobre los mismos archivos.

### Parallel Opportunities

- **Setup/Foundation**: T001 y T002 editan archivos distintos.
- **US1**: ejecutar en paralelo la preparación de pruebas T004, T005, T006 y T007 (archivos distintos); implementar cada capa después de que su prueba falle.
- **US2**: T012 (formulario) y T013 (checkbox) son independientes; T014 depende solo de T013.
- **US4**: T018 (rutas/App) y T019 (botones sociales/formulario) pueden probarse en paralelo.
- **Polish**: T024 (destino legal) y T025 (aprobación de diseño) son dependencias externas independientes.

### Parallel Example: User Story 1

```text
Después de completar Phase 2, escribir en paralelo:
T004 pruebas del caso de uso en src/application/registerAccount.test.ts
T005 pruebas del gateway en src/infrastructure/InMemoryRegistrationGateway.test.ts
T006 pruebas de éxito del formulario en src/ui/features/registration/RegistrationForm.test.tsx
T007 pruebas de navegación en src/App.test.tsx

Después, implementar en orden:
T008 puerto/caso de uso → T009 gateway → T010 UI → T011 rutas e inyección
```

## Implementation Strategy

### MVP

1. Completar Setup y Foundational.
2. Completar US1: creación demo válida, bloqueo de datos inválidos en dominio, `/login` y confirmación de éxito.
3. Validar US1 de forma independiente.
4. Completar US2 antes de considerar la pantalla lista para uso, ya que las dos historias tienen prioridad P1 y los errores inline son requisito del producto.

### Incremental Delivery

1. Foundation → US1 para demostrar el camino feliz de registro.
2. US2 añade corrección guiada de todos los campos y evita duplicados.
3. US3 añade recuperación ante fallos.
4. US4 completa navegación y avisos sociales.
5. US5 valida responsive y fidelidad visual; cerrar dependencias legales y de aprobación en Polish.

## Notes

- [P] indica archivos distintos y ausencia de dependencia entre las tareas del grupo.
- Playwright es la única dependencia nueva aprobada; no almacenar registros/contraseñas/diagnósticos en localStorage o sessionStorage.
- Usar solo datos ficticios; el adaptador en memoria no sirve para producción.
- Respetar TDD y la trazabilidad `US`/`FR` definida por la Constitución.
