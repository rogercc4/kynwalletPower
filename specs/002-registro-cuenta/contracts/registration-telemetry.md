# Contract: RegistrationDiagnostics (puerto de diagnóstico)

Contrato interno entre el caso de uso de registro y el adaptador local de diagnósticos. No transmite datos por red ni depende de un proveedor externo.

```ts
export type RegistrationOutcome =
  | 'created'
  | 'invalid'
  | 'email-already-registered'
  | 'unavailable';

export type RegistrationReasonCode =
  | 'validation'
  | 'duplicate-email'
  | 'gateway-error'
  | 'success';

export type RegistrationDiagnosticEvent = {
  event: 'registration.outcome';
  outcome: RegistrationOutcome;
  reasonCode: RegistrationReasonCode;
};

export type RegistrationDiagnosticsSnapshot = {
  events: readonly RegistrationDiagnosticEvent[];
  counters: Readonly<Record<RegistrationOutcome, number>>;
};

export interface RegistrationDiagnostics {
  record(outcome: RegistrationOutcome, reasonCode: RegistrationReasonCode): void;
  getSnapshot(): RegistrationDiagnosticsSnapshot;
}
```

## Comportamiento obligatorio

- Cada resultado del caso de uso registra exactamente un evento estructurado y aumenta el contador del resultado correspondiente.
- Los eventos solo incluyen el nombre fijo del evento, `outcome` y `reasonCode`, elegidos de las uniones permitidas.
- No se registran valores de formulario, correo, nombre, contraseña, confirmación, aceptación de términos ni excepciones crudas.
- Se conservan como máximo los 100 eventos más recientes y los contadores por resultado, solo en memoria durante la sesión; no se usan `console`, almacenamiento persistente ni transporte de red.
- Las pruebas verifican forma allowlist, conteos por resultado y ausencia de valores sensibles.

## Adaptador

`InMemoryRegistrationDiagnostics` mantiene hasta 100 eventos recientes y contadores en memoria y expone `getSnapshot()` tipado para inspección/pruebas. El adaptador es diagnóstico local de la demo, no telemetría operacional centralizada.
