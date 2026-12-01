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
| R1 | Nombre, correo y contraseña válidos y un correo normalizado nuevo | `created`; añade la cuenta solo a la colección en memoria compartida |
| R2 | Un correo que coincide con una cuenta existente después de recortar espacios y convertir a minúsculas | `email-already-registered`; no modifica la colección |
| R3 | Una excepción inesperada de infraestructura | `unavailable`; no se rechaza la promesa ni se devuelven detalles internos |
| R4 | Cualquier resultado | No registra ni devuelve la contraseña |
| R5 | Cualquier registro | No usa localStorage, sessionStorage, cookies ni URL para guardar credenciales o cuentas |
| R6 | La aplicación se recarga o cierra | Las cuentas agregadas en esta sesión dejan de existir |

El caso de uso valida `RegistrationFormData` antes de llamar a `register`. Para un formulario inválido devuelve `RegisterAccountResult` con `kind: 'invalid'` y los errores por campo sin invocar el gateway.

## Adaptador de demostración

`InMemoryRegistrationGateway` mantiene la colección de cuentas en el heap de la sesión. La colección de runtime es compartida con `InMemoryAuthGateway`, de modo que las cuentas creadas pueden usarse en la pantalla de login existente mientras la aplicación siga abierta. Esta es una simulación de producto, no un servicio para cuentas reales.

Las cuentas demo configuradas conservan el comportamiento actual: con configuración ausente o inválida el login sigue indicando servicio no disponible hasta que exista una cuenta creada en la sesión.

## Seguridad y manejo de errores

- La UI muestra un conflicto de correo junto al campo correspondiente.
- Cualquier fallo inesperado usa un mensaje genérico, permanece en `/registro` y permite volver a intentar.
- El gateway no escribe logs, métricas ni trazas con datos personales o credenciales.
- No se añade endpoint HTTP ni dependencia externa.
