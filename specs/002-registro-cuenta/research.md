# Research: Registro de cuenta KynWallet

## R1. Persistencia y servicio de registro

**Decision**: Implementar el registro como una demostración en memoria, confirmada por el usuario. No existe un servicio de registro ni backend en el repositorio. Los registros se guardan en una colección separada, solo durante la sesión actual, para confirmar creación y rechazar duplicados dentro del flujo; se pierden al recargar o cerrar la página. No se agregan al adaptador de autenticación y no permiten iniciar sesión. Por decisión del usuario, las cuentas `VITE_DEMO_USERS` se excluyen de la comparación de duplicados.

**Rationale**: El README define el producto actual como demo frontend sin backend ni base de datos. El usuario pidió reutilizar un servicio solo si existe y eligió explícitamente el modo en memoria. Para minimizar datos, tras confirmar solo se conserva el correo normalizado requerido para prevenir duplicados; nombre y contraseña se descartan. No se deben almacenar contraseñas en almacenamiento persistente ni presentar esta solución como registro de producción.

**Alternatives considered**:

- Añadir persistencia en `localStorage` o `sessionStorage`: rechazada porque expondría credenciales y contradice la política de seguridad.
- Añadir backend, base de datos o servicio remoto: rechazado porque no existe en el repositorio, amplía el alcance y exige infraestructura segura no solicitada.
- Compartir la cuenta nueva con el login: rechazado para conservar el alcance original y no alterar el comportamiento existente de autenticación.

**Evidence**: `README.md` (demo solo-cliente); `src/infrastructure/InMemoryAuthGateway.ts`; `src/infrastructure/loadDemoAccounts.ts`; elección del usuario del 2026-12-01.

## R2. Navegación entre pantallas

**Decision**: Añadir el mínimo de navegación necesario dentro de la aplicación usando la History API del navegador y el evento `popstate`, sin instalar una librería. `/` conserva el login actual, `/login` muestra ese mismo login y `/registro` muestra el formulario nuevo.

**Rationale**: La búsqueda del código no encontró router ni mecanismo de navegación. La History API permite cumplir las rutas requeridas y el botón atrás/adelante sin añadir dependencias ni cambiar el flujo del login.

**Alternatives considered**:

- Incorporar React Router: rechazado por la regla del usuario de no añadir dependencias y por ser innecesario para las dos rutas requeridas.
- Mantener todo bajo `/`: rechazado porque no cumpliría los enlaces y redirecciones explícitos a `/login`.

**Evidence**: `src/App.tsx`, `src/main.tsx` y `package.json`; búsquedas de `BrowserRouter`, `Routes`, `useNavigate`, `history.pushState` y servicios de navegación sin resultados.

## R3. Notificaciones

**Decision**: Reutilizar `Alert` con tono `info` y rol `status` para el éxito en `/login` y el aviso «Próximamente»; usar tono `error` para fallos globales del registro. Mantener el aviso de éxito en estado de navegación de la aplicación, nunca en URL ni almacenamiento.

**Rationale**: No existe un servicio toast/notificación. `Alert` ya proporciona estilos y anuncios accesibles mediante `role="status"` y `role="alert"`.

**Alternatives considered**:

- Añadir otra librería de notificaciones: rechazada por dependencia innecesaria y duplicación de UI.
- Pasar el mensaje de éxito en una query string: rechazada para evitar estado visible en URL y facilitar su exposición accidental.

**Evidence**: `src/ui/components/Alert/Alert.tsx`; usos existentes en `src/ui/features/login/LoginForm.tsx`.

## R4. Diseño Figma y componentes visuales

**Decision**: Usar el frame `04 · Registro` (nodo `31:2`) del archivo Figma indicado. Reutilizar tokens, tipografía Inter, `BrandPanel`, `TextField`, `PasswordField`, `Button`, `Checkbox`, `SocialButton`, `Divider` y `Alert`. Hacer configurable el copy de marca para conservar sin cambios el copy por defecto del login; crear una composición de registro que oculte completamente el panel de marca en mobile.

**Rationale**: El frame mide 1440 × 1024 px; presenta panel de marca de 620 px y formulario de 400 px. El panel de registro usa el titular «Comienza tu camino financiero.» y su texto de apoyo propio. `BrandPanel` ya contiene logo y tarjeta, pero actualmente tiene copy fijo del login. Su CSS existente muestra el panel/logo en mobile, mientras la especificación de registro pide solo el formulario; se requiere una regla de layout específica del registro.

**Alternatives considered**:

- Copiar componentes de campo y tarjeta en la feature nueva: rechazado porque duplicaría componentes existentes.
- Reutilizar `LoginScreen` sin cambios: rechazado porque muestra el copy de login y deja visible el panel/logo en mobile.
- Cambiar los tokens base para reproducir colores sin contraste: rechazado por WCAG 2.1 AA y Constitución 8.4. Se reutilizan las variantes accesibles ya documentadas en `src/ui/styles/tokens.css`.

**Evidence**: Figma MCP screenshot y metadata del nodo `31:2`; `src/ui/layout/BrandPanel/BrandPanel.tsx`; `src/ui/layout/BrandPanel/BrandPanel.module.css`; `src/ui/styles/tokens.css`; componentes bajo `src/ui/components/`.

## R5. Validación y límites de datos

**Decision**: Centralizar reglas nuevas en `src/domain/registration.ts` y reutilizar `normalizeEmail`, `isValidEmail`, `isValidPasswordLength` y los límites existentes de `src/domain/validation.ts`. Mantener la validación visual inline y volver a validar en el caso de uso antes de llamar al gateway. Rechazar correo duplicado tras normalizar espacios periféricos y mayúsculas.

**Rationale**: Evita divergencias entre UI y dominio, sigue los límites ya probados (email 254; contraseña 8–128; nombre 1–80) y la política existente de cuentas únicas. La contraseña y confirmación se comparan exactamente, sin recortar.

**Alternatives considered**:

- Duplicar expresiones regulares y límites en la UI: rechazado por Constitución 4.1.
- Validar solo desde los elementos HTML: rechazado porque no ofrece mensajes inline consistentes ni protege la frontera del caso de uso.

**Evidence**: `src/domain/validation.ts`; `src/infrastructure/loadDemoAccounts.ts`; pruebas de validación existentes.

## R6. Pruebas y verificación

**Decision**: Seguir Vitest, Testing Library, `user-event` y `axe-core`; añadir Playwright Test como dependencia de desarrollo aprobada para pruebas reales de responsive y recorrido de teclado en navegador. Mantener pruebas unitarias para validación/caso de uso/adaptador, pruebas funcionales de formulario/navegación y auditorías axe de estados inicial, error y éxito.

**Rationale**: Es el patrón existente y permite TDD, trazabilidad por historia/requisito y revisión de teclado/roles. El helper `expectNoA11yViolations` ya omite contraste porque jsdom no calcula estilos; los tokens se revisan aparte.

**Alternatives considered**:

- Mantener solo pruebas manuales de responsive: rechazado porque jsdom no calcula media queries y la Constitución exige pruebas automatizadas antes de cambios de comportamiento.

**Evidence**: `package.json`; `vite.config.ts`; `src/App.test.tsx`; `src/ui/features/login/LoginForm.test.tsx`; `src/test/a11y.ts`; aprobación del usuario del 2026-12-01 para Playwright.

## R7. Enlace a términos

**Decision**: Mantener el enlace y su presentación visual como en Figma, conectado al destino oficial de términos que proporcione el producto; no crear contenido legal ni una ruta inventada dentro de esta feature.

**Rationale**: El repositorio no contiene una página ni URL legal. Inventar una ruta local generaría un enlace roto y redactar términos excede el alcance.

**Alternatives considered**:

- `href="#"` o una ruta local inexistente: rechazado por ser una interacción engañosa.
- Crear términos legales como parte del registro: rechazado porque no hay contenido aprobado.

**Dependency**: El usuario indicó que la URL sigue pendiente. El responsable del producto debe entregar el destino oficial antes de liberar la interfaz.

## R8. Diagnósticos locales y no sensibles

**Decision**: Añadir un puerto de diagnóstico con un adaptador en memoria que conserva hasta 100 eventos estructurados recientes y contadores por resultado, sin red ni persistencia. Los eventos solo contienen nombres de evento, resultado y códigos de motivo permitidos; no contienen valores del formulario ni excepciones crudas. No usar `console`, ya que ESLint prohíbe esas llamadas.

**Rationale**: La Constitución 8.7 requiere logs estructurados y métricas. El repositorio no tiene proveedor ni infraestructura de telemetría y no permite logs de consola; un adaptador local satisface el diagnóstico de esta demo sin dependencias, PII ni cambios de backend. El límite de 100 eventos recientes evita crecimiento de memoria no acotado; los datos se descartan al cerrar/recargar.

**Alternatives considered**:

- Añadir telemetría remota: rechazado por falta de proveedor aprobado y por ampliar el alcance/red.
- Registrar valores o excepciones: rechazado por los requisitos de privacidad y seguridad.
- Omitir observabilidad: rechazado por incumplir la Constitución 8.7.

**Evidence**: `eslint.config.js` prohíbe `console`; `src/` no contiene logger, métricas ni proveedor; aprobación del usuario del 2026-12-01 para un adaptador local efímero.
