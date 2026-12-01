# Quickstart: Registro de cuenta KynWallet

Guía de ejecución y verificación del registro en la demo frontend.

## Requisitos

- Node.js 20 LTS o superior.
- npm 10 o superior.
- Chromium instalado para Playwright (`npx playwright install chromium`).

## Preparar y ejecutar

```bash
npm ci
npx playwright install chromium
npm run dev
```

Abrir la URL local del servidor y visitar `/registro`. No se necesita servicio externo ni configurar cuentas de demo para probar el flujo de registro. Para probar cuentas iniciales de login, seguir la configuración de `VITE_DEMO_USERS` documentada en el [README](../../README.md).

## Verificación automatizada

Durante el desarrollo TDD, ejecutar primero las pruebas nuevas enfocadas:

```bash
npm test -- src/domain/registration.test.ts src/application/registerAccount.test.ts src/infrastructure/InMemoryRegistrationGateway.test.ts src/infrastructure/InMemoryRegistrationDiagnostics.test.ts src/ui/features/registration/RegistrationForm.test.tsx src/App.test.tsx
```

Luego ejecutar los controles completos de cumplimiento:

```bash
npm run verify
npm run test:e2e
```

El resultado esperado es salida exitosa en lint, formato, typecheck, cobertura (≥80 %), build, auditoría de dependencias/licencias y escaneo de secretos. `npm run test:e2e` ejecuta pruebas de Chromium a 320, 768, 960 y 1440 px, además del recorrido por teclado.

## Escenarios manuales

| # | Acción | Resultado esperado |
|---|---|---|
| 1 | En `/registro`, enviar vacío | Errores inline para los campos y términos; no se intenta registrar |
| 2 | Ingresar correo inválido, contraseña de 7 caracteres o confirmación distinta | Error junto al campo correspondiente |
| 3 | Enviar una cuenta válida y aceptar los términos | Botón ocupado durante el procesamiento; luego navega a `/login` con aviso de éxito |
| 4 | Usar la cuenta recién creada en `/login` | No autentica; el flujo de login y las cuentas `VITE_DEMO_USERS` conservan su comportamiento previo |
| 5 | Recargar y volver a intentar el mismo correo | La colección de registro de sesión se reinicia; el registro vuelve a permitir ese correo |
| 6 | Usar un correo ya registrado por este flujo en la sesión | Conflicto junto al correo y sin duplicar el registro |
| 7 | Simular fallo del gateway en pruebas | Alerta general, permanece en `/registro`, sin datos sensibles |
| 8 | Inspeccionar eventos y contadores de diagnóstico | Resultado y código permitido, sin datos de formulario ni persistencia |
| 9 | Activar Google o Apple | Se anuncia «Próximamente» sin iniciar autenticación |
| 10 | Activar «¿Ya tienes cuenta? Inicia sesión» | Se abre `/login`; atrás/adelante restaura la ruta |
| 11 | Recorrer por teclado y revisar con lector/auditoría accesible | Orden lógico, errores y estados anunciados, foco visible |
| 12 | Ejecutar Playwright a 320, 768, 960 y 1440 px | Mobile muestra solo el formulario; escritorio muestra ambos paneles; sin scroll horizontal |
| 13 | Comparar a 1440 × 1024 con Figma | Copy, jerarquía, tipografía, espaciado, campos y acciones conservan el diseño aprobado |

Usar únicamente datos ficticios. El registro en memoria no es apropiado para cuentas ni contraseñas reales y se descarta al cerrar o recargar la aplicación.
Los diagnósticos son efímeros y contienen solo resultado y código de motivo. La URL oficial de términos y condiciones sigue pendiente; no usar un destino inventado ni liberar el formulario hasta recibirlo.
