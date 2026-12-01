# Feature Specification: Registro de cuenta KynWallet

**Feature Branch**: `feature/registro-roger-contreras`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "Quiero una pantalla de registro para que un nuevo cliente de KynWallet cree su cuenta. El usuario debe poder ingresar su nombre completo, correo electrónico, contraseña y confirmación de contraseña, aceptar los términos y condiciones y crear su cuenta. También debe poder navegar a /login mediante el enlace «¿Ya tienes cuenta? Inicia sesión». La cuenta se crea solo si todos los campos están completos, el correo electrónico tiene un formato válido, la contraseña tiene al menos 8 caracteres, ambas contraseñas coinciden y se han aceptado los términos y condiciones. Si el registro es exitoso, el usuario es redirigido a /login con un mensaje de éxito. Si algo falla, el usuario ve mensajes de validación junto a los campos correspondientes o un mensaje de error si no se pudo completar el registro, permaneciendo en el formulario. La pantalla debe respetar el diseño de Figma [04 · Registro](https://www.figma.com/design/m3kHZOmuMieJu7QvQwBxaD/Billetera-Virtual---Prototipos--Copy-?node-id=31-2). Debe mostrar dos paneles en desktop y únicamente el formulario en mobile. Queda fuera de alcance la autenticación real mediante Google y Apple, cuyos botones deben mostrar una alerta «Próximamente», así como la implementación del inicio de sesión y la recuperación de contraseña."

**Diseño de referencia**: Figma, frame `04 · Registro` (nodo `31:2`). En desktop muestra un panel de marca con logo, titular, texto de apoyo y tarjeta ilustrativa; el panel del formulario contiene el título «Crea tu cuenta», cuatro campos, aceptación de términos, botón «Crear cuenta», opciones sociales y enlace de inicio de sesión. En mobile se muestra solo el formulario.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Crear una cuenta nueva (Priority: P1)

Como nuevo cliente de KynWallet, quiero completar mis datos y aceptar los términos para crear una cuenta y continuar hacia el inicio de sesión.

**Why this priority**: Crear la cuenta es el propósito principal de esta pantalla y habilita el flujo de nuevos clientes.

**Independent Test**: Completar nombre, correo válido, contraseña válida y confirmación coincidente; aceptar los términos y enviar. Verificar que se crea la cuenta y se abre `/login` con una confirmación de éxito.

**Acceptance Scenarios**:

1. **Given** el formulario de registro, **When** el usuario completa todos los campos con datos válidos, acepta los términos y selecciona «Crear cuenta», **Then** se solicita la creación de la cuenta y, si tiene éxito, se le redirige a `/login` con un mensaje de éxito anunciado.
2. **Given** que se está procesando un registro válido, **When** la solicitud sigue en curso, **Then** se indica que el envío está en curso y se impiden envíos duplicados.
3. **Given** un registro creado correctamente, **When** se muestra `/login`, **Then** el mensaje de éxito es visible y accesible sin exponer la contraseña.

---

### User Story 2 - Corregir datos inválidos o incompletos (Priority: P1)

Como nuevo cliente, quiero recibir indicaciones junto a los campos que necesitan corrección para poder completar el registro correctamente.

**Why this priority**: La validación evita solicitudes con datos incompletos o inconsistentes y explica al usuario cómo corregirlas.

**Independent Test**: Enviar el formulario vacío y después probar correo mal formado, contraseña corta, confirmación distinta y términos sin aceptar. Verificar los mensajes asociados y que no se crea la cuenta.

**Acceptance Scenarios**:

1. **Given** el formulario vacío, **When** el usuario lo envía, **Then** se informa junto a cada campo obligatorio que debe completarlo y se solicita aceptar los términos.
2. **Given** un correo con formato inválido, **When** el usuario abandona el campo o envía el formulario, **Then** se muestra un mensaje junto al correo y no se intenta crear la cuenta.
3. **Given** una contraseña de menos de 8 caracteres, **When** se valida el formulario, **Then** se muestra el error junto a la contraseña y no se intenta crear la cuenta.
4. **Given** contraseñas que no coinciden, **When** se valida el formulario, **Then** se muestra el error junto a la confirmación y no se intenta crear la cuenta.
5. **Given** que el usuario corrige un campo inválido, **When** el nuevo valor cumple sus reglas, **Then** desaparece el error de ese campo.
6. **Given** un error asociado a un campo, **When** una tecnología de asistencia recorre ese campo, **Then** el error se anuncia como parte de su descripción accesible.
7. **Given** una cuenta que ya existe con el mismo correo, **When** el usuario intenta registrarlo de nuevo, **Then** se informa el problema junto al correo y no se crea una cuenta duplicada.

---

### User Story 3 - Recuperarse de un error al crear la cuenta (Priority: P2)

Como nuevo cliente, quiero saber si el registro no pudo completarse y permanecer en el formulario para poder intentarlo de nuevo.

**Why this priority**: Un fallo del servicio no debe presentarse como éxito ni hacer que el usuario pierda el contexto de su registro.

**Independent Test**: Simular un fallo al crear una cuenta con datos válidos. Verificar que se muestra un mensaje comprensible, se mantiene el formulario y no se navega a `/login`.

**Acceptance Scenarios**:

1. **Given** datos válidos y un fallo en la creación de la cuenta, **When** el usuario envía el formulario, **Then** se muestra un mensaje de error general sin detalles internos y permanece en el formulario.
2. **Given** que se muestra un error de creación, **When** el usuario corrige o reenvía los datos, **Then** puede volver a intentar y no se afirma que la cuenta fue creada hasta recibir confirmación.

---

### User Story 4 - Navegar a inicio de sesión o conocer las opciones sociales (Priority: P2)

Como visitante que ya tiene cuenta o prefiere una opción social, quiero poder ir al inicio de sesión o saber que las opciones sociales aún no están disponibles.

**Why this priority**: Mantiene accesibles las rutas visibles en el diseño sin ampliar el alcance a autenticación social.

**Independent Test**: Activar el enlace «¿Ya tienes cuenta? Inicia sesión» y verificar la navegación a `/login`; activar Google y Apple y verificar el aviso «Próximamente».

**Acceptance Scenarios**:

1. **Given** el formulario de registro, **When** el usuario activa «¿Ya tienes cuenta? Inicia sesión», **Then** navega a `/login`, que muestra la pantalla de inicio de sesión existente.
2. **Given** el formulario de registro, **When** el usuario activa Google o Apple, **Then** se muestra una alerta «Próximamente» y no se inicia autenticación externa.

---

### User Story 5 - Usar el formulario en desktop y mobile (Priority: P3)

Como visitante, quiero que el registro sea claro y utilizable tanto en escritorio como en un dispositivo móvil.

**Why this priority**: La adaptación visual es necesaria para que el flujo funcione en los tamaños de pantalla previstos por el diseño.

**Independent Test**: Abrir el registro en un viewport de escritorio y otro móvil. Verificar los paneles correspondientes, la legibilidad y la ausencia de desplazamiento horizontal.

**Acceptance Scenarios**:

1. **Given** un viewport de escritorio, **When** se abre el registro, **Then** aparecen el panel de marca y el panel del formulario lado a lado, siguiendo la jerarquía y el contenido del frame de Figma.
2. **Given** un viewport mobile, **When** se abre el registro, **Then** solo aparece el formulario y todos sus campos, acciones y textos se pueden utilizar sin desplazamiento horizontal.

### Edge Cases

- El correo contiene espacios al inicio o al final: se eliminan antes de validar y enviar; las comparaciones de correo no distinguen mayúsculas.
- El nombre o el correo exceden sus límites: se rechaza el envío con un error asociado al campo, sin solicitar la creación.
- La confirmación está vacía o difiere de la contraseña: se presenta el error en la confirmación.
- El usuario intenta enviar varias veces mientras se procesa la solicitud: solo se procesa un intento a la vez.
- El servicio rechaza el correo o responde con un error inesperado: se muestra un mensaje seguro, se conserva el formulario y no se simula éxito.
- El usuario navega a `/login` mediante el enlace antes de completar el registro: no se crea ninguna cuenta.
- Un viewport mobile mide 320 px de ancho: el formulario sigue siendo completamente utilizable sin desbordamiento horizontal.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: La pantalla DEBE reproducir el contenido, estructura y jerarquía visual del frame `04 · Registro` de Figma.
- **FR-002**: El formulario DEBE permitir ingresar nombre completo, correo electrónico, contraseña y confirmación de contraseña.
- **FR-003**: El formulario DEBE incluir una casilla de aceptación de términos y condiciones y un enlace identificable a dichos términos.
- **FR-004**: El sistema DEBE exigir que todos los campos tengan contenido y que los términos estén aceptados antes de solicitar la creación de la cuenta.
- **FR-005**: El sistema DEBE validar que el correo tenga formato válido y no exceda 254 caracteres.
- **FR-006**: El sistema DEBE validar que la contraseña tenga al menos 8 caracteres y no exceda 128 caracteres.
- **FR-007**: El sistema DEBE validar que la confirmación coincida exactamente con la contraseña.
- **FR-008**: El sistema DEBE mostrar mensajes comprensibles junto a los campos inválidos y al control de términos, y DEBE retirar cada mensaje cuando se corrija el dato correspondiente.
- **FR-009**: El sistema NO DEBE solicitar la creación de la cuenta mientras existan errores de validación o los términos no estén aceptados.
- **FR-010**: Con datos válidos, el sistema DEBE solicitar la creación de la cuenta y evitar solicitudes duplicadas mientras procesa el intento.
- **FR-011**: Solo después de que la creación se confirme correctamente, el sistema DEBE redirigir a `/login` y presentar un mensaje de éxito anunciado de manera accesible.
- **FR-012**: Si la creación falla, el sistema DEBE mantener al usuario en el formulario y mostrar un mensaje general que no exponga detalles técnicos ni datos sensibles.
- **FR-013**: El sistema NO DEBE almacenar la contraseña en almacenamiento persistente del navegador, incluirla en URLs ni exponerla en mensajes o registros.
- **FR-014**: El enlace «¿Ya tienes cuenta? Inicia sesión» DEBE navegar a `/login`, donde se presenta la pantalla de inicio de sesión existente.
- **FR-015**: Los botones Google y Apple DEBEN mostrar una alerta con el texto «Próximamente» sin iniciar autenticación externa.
- **FR-016**: En escritorio, la pantalla DEBE presentar el panel de marca y el formulario en paneles separados; en mobile, DEBE mostrar únicamente el formulario.
- **FR-017**: La interfaz DEBE funcionar desde 320 px de ancho sin desplazamiento horizontal.
- **FR-018**: Los campos, errores, alertas y navegación DEBEN ser accesibles mediante teclado y tecnologías de asistencia, con etiquetas asociadas, foco visible y contraste suficiente para WCAG 2.1 nivel AA.
- **FR-019**: La pantalla de registro DEBE estar disponible en `/registro`; abrir `/login` DEBE mostrar la pantalla de inicio de sesión existente.
- **FR-020**: El sistema DEBE impedir la creación de otra cuenta con un correo ya registrado mediante este flujo durante la sesión actual, ignorando mayúsculas y espacios periféricos, e informar el conflicto junto al correo. Las cuentas configuradas en `VITE_DEMO_USERS` no forman parte de esta comprobación.

### Key Entities

- **Datos de registro**: nombre completo, correo electrónico, contraseña, confirmación y estado de aceptación de términos ingresados durante un intento; no se conservan como sesión tras finalizar el flujo.
- **Cuenta nueva**: cuenta creada para un cliente, identificada por su correo y asociada a su nombre; su creación solo se considera exitosa tras confirmación del servicio responsable.
- **Resultado de registro**: resultado confirmado, error de validación o fallo de creación; determina si se redirige a `/login` o se permanece en el formulario.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: El 100 % de los intentos que omiten un campo obligatorio, usan correo inválido, contraseña menor de 8 caracteres, confirmación distinta o no aceptan términos se bloquean antes de crear una cuenta y muestran indicaciones comprensibles.
- **SC-002**: En un escenario exitoso, el usuario llega a `/login` con confirmación visible después de que el servicio confirma la creación; en un escenario fallido, permanece en el formulario y ve el error.
- **SC-003**: El 100 % de los escenarios de aceptación de las historias P1 y P2 se verifican satisfactoriamente.
- **SC-004**: La pantalla puede operarse completamente con teclado y no presenta incumplimientos WCAG 2.1 AA en una auditoría automatizada de accesibilidad.
- **SC-005**: En pruebas a 320 px de ancho y en escritorio, los controles y textos del flujo son utilizables sin desbordamiento horizontal y conservan la disposición prevista para cada tamaño.
- **SC-006**: Ninguna contraseña queda expuesta en URLs, almacenamiento persistente del navegador, mensajes de error o registros de diagnóstico.
- **SC-007**: Cada intento procesado por el caso de uso emite un evento de diagnóstico estructurado y actualiza un contador en memoria. Los eventos solo incluyen el tipo de evento, resultado y código de motivo permitido; nunca incluyen datos del formulario, correo, contraseña, confirmación ni excepciones sin filtrar.

## Assumptions

- El repositorio no incluye un servicio real de registro ni backend. Para esta demostración, solo se conserva el correo normalizado en una colección de registro en memoria para impedir duplicados durante la sesión actual; el nombre y la contraseña se descartan al completar el intento. La colección se pierde al recargar o cerrar la aplicación. No se agregan cuentas a la autenticación ni permiten iniciar sesión. Esta funcionalidad no es apropiada para cuentas ni credenciales reales.
- La unicidad de FR-020 se aplica a los registros creados mediante este flujo durante la sesión actual; las cuentas de autenticación demo configuradas en `VITE_DEMO_USERS` no forman parte de esa colección.
- El límite máximo de contraseña es 128 caracteres y el nombre completo admite de 1 a 80 caracteres, siguiendo los límites usados por las cuentas de demostración existentes; el correo admite hasta 254 caracteres.
- Los espacios periféricos del correo se eliminan antes de validarlo y compararlo; la contraseña se conserva exactamente como se ingresó.
- `/login` representa la pantalla de inicio de sesión ya existente. Esta feature habilita la navegación hacia ella, pero no modifica su flujo de autenticación ni implementa recuperación de contraseña.
- La pantalla nueva queda disponible en `/registro`, una ruta convencional para el registro en español; no se especificó otra URL.
- Los términos y condiciones cuentan con un destino publicado por el producto; la especificación requiere el enlace pero no define ni redacta el contenido legal.
- La interfaz permanece en español. Google y Apple son únicamente opciones visuales con el aviso «Próximamente».
- No existen BRD ni ARD para esta funcionalidad; si se incorporan, esta especificación DEBE alinearse con ellos conforme al Principio VI de la Constitución.
