# Contract: UI de registro KynWallet

Contrato observable de pantalla y navegación para `/registro`, `/login` y `/`.

## Rutas y navegación

| Ruta/acción | Comportamiento |
|---|---|
| `/` | Conserva la pantalla de login actual por compatibilidad |
| `/login` | Muestra la pantalla de login existente |
| `/registro` | Muestra la pantalla de registro |
| «¿Ya tienes cuenta? Inicia sesión» | Navega a `/login` |
| Registro confirmado | Navega a `/login` y muestra un anuncio de éxito accesible |
| Atrás/adelante del navegador | Restaura la ruta de pantalla y no repite operaciones de registro |

La navegación se implementa con History API y `popstate`; no se agrega una librería de routing. El estado de notificación de éxito se conserva solo en memoria de la aplicación y no incluye datos sensibles.
El login y la autenticación existentes permanecen sin cambios; los registros nuevos no se convierten en credenciales utilizables en `/login`.

## Campos y accesibilidad

| Etiqueta visible | Tipo | Contrato |
|---|---|---|
| Nombre completo | Texto | Obligatorio, longitud efectiva de 1–80 |
| Correo electrónico | Email | Obligatorio, formato válido, máximo 254 |
| Contraseña | Password | Obligatoria, 8–128 caracteres; oculta inicialmente y con control accesible de visibilidad |
| Confirmar contraseña | Password | Obligatoria, debe coincidir exactamente; control accesible de visibilidad |
| Acepto los términos y condiciones | Checkbox + enlace | Checkbox requerido; enlace apunta al destino legal oficial entregado por producto |

- Todo campo tiene etiqueta programática.
- Los errores inline se conectan mediante `aria-describedby`, activan `aria-invalid` y se anuncian al recibir foco.
- El error general usa `Alert` con `role="alert"`; el éxito y «Próximamente» usan `Alert` con `role="status"`.
- El botón «Crear cuenta» anuncia estado ocupado y se deshabilita durante el envío.
- No se envía el formulario inválido ni se procesan solicitudes concurrentes.
- Google y Apple muestran «Próximamente»; no inician autenticación externa.

## Diseño responsive

- Desktop: panel de marca con logo, titular y tarjeta; panel de formulario alineado al frame Figma `04 · Registro` (1440 × 1024, panel de marca 620 px, formulario 400 px).
- Mobile: solo se muestra el formulario; controles utilizables desde 320 px sin scroll horizontal.
- Se reutilizan tokens de `src/ui/styles/tokens.css`; se conservan variantes accesibles ya existentes para cumplir WCAG 2.1 AA.

## Mensajes y estados observables

- Datos inválidos: errores inline por campo, formulario presente y sin invocar el gateway.
- Correo duplicado: error inline en correo; formulario presente.
- Fallo del registro: alerta general segura; formulario presente.
- Registro confirmado: navegación a login con mensaje de éxito.
- Autenticación social: anuncio «Próximamente».

El destino legal de términos no está definido en el repositorio y debe ser suministrado por producto antes de liberar la pantalla.
