# Quickstart: Registro de cuenta KynWallet

Guía de ejecución y verificación del registro en la demo frontend.

## Requisitos

- Node.js 20 LTS o superior.
- npm 10 o superior.

## Preparar y ejecutar

```bash
npm install
npm run dev
```

Abrir la URL local del servidor y visitar `/registro`. No se necesita servicio externo ni configurar cuentas de demo para probar el flujo de registro. Para probar cuentas iniciales de login, seguir la configuración de `VITE_DEMO_USERS` documentada en el [README](../../README.md).

## Verificación automatizada

Durante el desarrollo TDD, ejecutar primero las pruebas nuevas enfocadas:

```bash
npm test -- src/domain/registration.test.ts src/application/registerAccount.test.ts src/infrastructure/InMemoryRegistrationGateway.test.ts src/ui/features/registration/RegistrationForm.test.tsx src/App.test.tsx
```

Luego ejecutar los controles completos de cumplimiento:

```bash
npm run verify
```

El resultado esperado es salida exitosa en lint, formato, typecheck, cobertura (≥80 %), build, auditoría de dependencias/licencias y escaneo de secretos.

## Escenarios manuales

| # | Acción | Resultado esperado |
|---|---|---|
| 1 | En `/registro`, enviar vacío | Errores inline para los campos y términos; no se intenta registrar |
| 2 | Ingresar correo inválido, contraseña de 7 caracteres o confirmación distinta | Error junto al campo correspondiente |
| 3 | Enviar una cuenta válida y aceptar los términos | Botón ocupado durante el procesamiento; luego navega a `/login` con aviso de éxito |
| 4 | Iniciar sesión inmediatamente con la cuenta recién creada | El login demo acepta la cuenta durante la sesión actual |
| 5 | Recargar y volver a intentar la cuenta nueva | La cuenta ya no existe en la demo de memoria; no se afirma persistencia |
| 6 | Usar un correo ya presente en cuentas demo o ya registrado | Conflicto junto al correo y sin duplicar la cuenta |
| 7 | Simular fallo del gateway en pruebas | Alerta general, permanece en `/registro`, sin datos sensibles |
| 8 | Activar Google o Apple | Se anuncia «Próximamente» sin iniciar autenticación |
| 9 | Activar «¿Ya tienes cuenta? Inicia sesión» | Se abre `/login`; atrás/adelante restaura la ruta |
| 10 | Recorrer por teclado y revisar con lector/auditoría accesible | Orden lógico, errores y estados anunciados, foco visible |
| 11 | Probar ancho de 320 px y escritorio | Mobile muestra solo el formulario; escritorio muestra ambos paneles; sin scroll horizontal |

Usar únicamente datos ficticios. El registro en memoria no es apropiado para cuentas ni contraseñas reales y se descarta al cerrar o recargar la aplicación.
