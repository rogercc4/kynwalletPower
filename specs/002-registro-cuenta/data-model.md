# Modelo de datos: Registro de cuenta KynWallet

El flujo es de demostración y solo conserva los registros y diagnósticos en memoria durante la sesión actual de la aplicación. No se persisten contraseñas ni datos nuevos en almacenamiento del navegador. La memoria se descarta al recargar o cerrar la página. Los registros no se comparten con el adaptador de autenticación.

## RegistrationFormData (dominio)

Datos transitorios introducidos en el formulario:

| Campo | Tipo | Reglas |
|---|---|---|
| `fullName` | string | Obligatorio; espacios periféricos eliminados; entre 1 y 80 caracteres tras normalizar |
| `email` | string | Obligatorio; se normaliza con `normalizeEmail`; formato válido y máximo 254 caracteres |
| `password` | string | Obligatoria; entre 8 y 128 caracteres; no se recorta |
| `confirmPassword` | string | Obligatoria; debe coincidir exactamente con `password`; no se recorta |
| `acceptedTerms` | boolean | Debe ser `true` para solicitar el registro; no se envía al gateway en esta demo |

El formulario no envía al gateway los campos de confirmación ni aceptación; son validaciones/interacciones de la UI. Al gateway solo se entrega nombre, correo y contraseña tras pasar todas las reglas.

## RegistrationErrors (dominio)

Mapa parcial de errores por campo: `fullName`, `email`, `password`, `confirmPassword` y `acceptedTerms`. El caso de uso devuelve estos errores sin invocar el gateway cuando hay datos inválidos.

Reglas compartidas:

- El correo se recorta y se convierte a minúsculas antes de validar y comparar.
- Email: patrón existente, longitud máxima 254.
- Contraseña: longitud entre 8 y 128, conservando todos sus caracteres.
- Confirmación: comparación exacta.
- Nombre: entre 1 y 80 caracteres después de recortar.
- `acceptedTerms` requerido.
- Un correo normalizado ya registrado por este flujo durante la sesión actual no puede registrarse por segunda vez; las cuentas `VITE_DEMO_USERS` se excluyen.

## RegistrationRecord (registro)

Registro mínimo conservado solo para prevenir duplicados durante la sesión:

| Campo | Tipo | Descripción |
|---|---|---|
| `email` | string | Identificador normalizado único dentro de la colección de registro de esta sesión |

Solo se conserva el correo normalizado necesario para prevenir duplicados. Nombre y contraseña se descartan al completar el intento. `RegistrationRecord` no es `DemoAccount` y no se añade a la colección usada por `InMemoryAuthGateway`. Los emails de `VITE_DEMO_USERS` se excluyen de la unicidad de registro; solo se comparan los registros creados por este flujo durante la sesión actual. El login y su comportamiento de indisponibilidad/configuración permanecen sin cambios.

## RegistrationDiagnosticEvent (infraestructura)

Evento local de diagnóstico con campos allowlist:

| Campo | Tipo | Regla |
|---|---|---|
| `event` | literal | Nombre fijo del evento de registro |
| `outcome` | unión literal | Resultado de registro permitido (`created`, `invalid`, `email-already-registered`, `unavailable`) |
| `reasonCode` | unión literal | Código no sensible para la categoría del resultado |

El adaptador mantiene como máximo 100 eventos recientes y contadores por resultado únicamente en memoria. No incluye valores del formulario, correo, contraseña, confirmación ni detalles crudos de excepciones, y no envía datos por red.

## RegisterAccountResult (aplicación)

Estados posibles:

- `created`: registro añadido a la colección efímera de registro, separada de autenticación; la UI navega a `/login` con aviso de éxito.
- `email-already-registered`: correo normalizado duplicado; la UI informa junto al campo de correo y mantiene el formulario.
- `unavailable`: error inesperado del gateway; la UI muestra el error general y mantiene el formulario.
- `invalid`: el caso de uso rechaza los datos y devuelve errores de campo; el gateway no se invoca.

## Transiciones de estado de UI

```text
idle → invalid
idle → submitting → created → /login + status
idle → submitting → email-already-registered → idle + email error
idle → submitting → unavailable → idle + alert
```

Durante `submitting`, el botón se deshabilita y no admite envíos concurrentes. Navegar fuera de `/registro` descarta los valores del formulario.
