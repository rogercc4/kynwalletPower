# Contract: RegistrationGateway (puerto de registro)

Interfaz entre el caso de uso de registro y la infraestructura de demostración. La UI no debe depender de una implementación concreta; la dependencia se inyecta desde `src/main.tsx`.

```ts
export interface RegistrationGateway {
  register(input: NewAccount): Promise<RegistrationGatewayResult>;
}

export type NewAccount = {
  fullName: string;
  email: string;
  password: string;
};

export type RegistrationErrors = Partial<
  Record<'fullName' | 'email' | 'password' | 'confirmPassword' | 'acceptedTerms', string>
>;

export type RegistrationGatewayResult =
  | { kind: 'created' }
  | { kind: 'email-already-registered' }
  | { kind: 'unavailable' };

export type RegisterAccountResult =
  | RegistrationGatewayResult
  | { kind: 'invalid'; errors: RegistrationErrors };
```

## Comportamiento obligatorio

| # | Dado | Resultado |
|---|---|---|
| R1 | Nombre, correo y contraseña válidos y un correo normalizado nuevo dentro del registro de esta sesión | `created`; añade solo el correo normalizado a la colección de registro en memoria; descarta nombre y contraseña |
| R2 | Un correo que coincide con un registro previo de esta sesión después de recortar espacios y convertir a minúsculas | `email-already-registered`; no modifica la colección |
| R3 | Una excepción inesperada de infraestructura | `unavailable`; no se rechaza la promesa ni se devuelven detalles internos |
| R4 | Cualquier resultado | No registra, conserva ni devuelve la contraseña después de completar el caso de uso |
| R5 | Cualquier registro | No usa localStorage, sessionStorage, cookies ni URL para guardar credenciales o cuentas |
| R6 | La aplicación se recarga o cierra | Las cuentas agregadas en esta sesión dejan de existir |

El caso de uso valida `RegistrationFormData` antes de llamar a `register`. Para un formulario inválido devuelve `RegisterAccountResult` con `kind: 'invalid'` y los errores por campo sin invocar el gateway.

## Adaptador de demostración

`InMemoryRegistrationGateway` mantiene una colección de `RegistrationRecord` separada en el heap de la sesión. Solo conserva el correo normalizado necesario para prevenir duplicados. No modifica ni comparte datos con `InMemoryAuthGateway`; los registros nuevos no pueden usarse para iniciar sesión. La unicidad solo incluye registros creados por este flujo durante la sesión, no los emails de `VITE_DEMO_USERS`. Esta es una simulación de producto, no un servicio para cuentas reales.

Las cuentas demo configuradas conservan el comportamiento actual: con configuración ausente o inválida el login sigue indicando servicio no disponible, incluso después de completar un registro.

## Seguridad y manejo de errores

- La UI muestra un conflicto de correo junto al campo correspondiente.
- Cualquier fallo inesperado usa un mensaje genérico, permanece en `/registro` y permite volver a intentar.
- El gateway no escribe valores del formulario, logs con datos personales ni credenciales. Los diagnósticos se emiten mediante el puerto separado definido en [registration-telemetry.md](./registration-telemetry.md).
- No se añade endpoint HTTP ni dependencia externa.
