# Modelo de datos: Registro de cuenta KynWallet

El flujo es de demostración y solo conserva las cuentas registradas en memoria durante la sesión actual de la aplicación. No se persisten contraseñas ni datos nuevos en almacenamiento del navegador. La memoria se descarta al recargar o cerrar la página.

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
- Un correo normalizado que ya exista no puede registrarse por segunda vez.

## DemoAccount (existente)

Cuenta disponible en el adaptador de autenticación demo:

| Campo | Tipo | Descripción |
|---|---|---|
| `email` | string | Identificador normalizado único |
| `password` | string | Secreto de demo mantenido solo en memoria durante la sesión de registro |
| `displayName` | string | Nombre mostrado por la pantalla de login existente |

La nueva cuenta se añade a la colección mutable en memoria compartida por los adaptadores de registro y autenticación. La configuración de cuentas de demo ya existente y su comportamiento previo de indisponibilidad no cambian antes de crear una cuenta. Tras registrar una cuenta, esa cuenta puede utilizarse en el login durante la sesión actual.

## RegisterAccountResult (aplicación)

Estados posibles:

- `created`: cuenta demo añadida a la colección en memoria; la UI navega a `/login` con aviso de éxito.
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
