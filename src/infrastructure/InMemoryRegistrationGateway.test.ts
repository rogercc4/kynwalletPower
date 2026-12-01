import { InMemoryAuthGateway } from './InMemoryAuthGateway';
import { InMemoryRegistrationGateway } from './InMemoryRegistrationGateway';

describe('InMemoryRegistrationGateway', () => {
  it('crea y rechaza duplicados por correo normalizado dentro de la sesión', async () => {
    const gateway = new InMemoryRegistrationGateway({ delayMs: 0 });

    await expect(
      gateway.register({
        fullName: 'Ana Rivera',
        email: ' Ana@Example.test ',
        password: 'registro-test-123',
      }),
    ).resolves.toEqual({ kind: 'created' });

    await expect(
      gateway.register({
        fullName: 'Ana Rivera',
        email: 'ana@example.test',
        password: 'otra-contraseña',
      }),
    ).resolves.toEqual({ kind: 'email-already-registered' });
  });

  it('no comparte registros con las cuentas configuradas para autenticación', async () => {
    const email = 'ana@example.test';
    const auth = new InMemoryAuthGateway(
      [{ email, password: 'demo-password', displayName: 'Ana Rivera' }],
      { delayMs: 0 },
    );
    const registration = new InMemoryRegistrationGateway({ delayMs: 0 });

    await registration.register({ fullName: 'Ana Rivera', email, password: 'registro-test-123' });

    await expect(auth.authenticate({ email, password: 'demo-password' })).resolves.toEqual({
      kind: 'success',
      displayName: 'Ana Rivera',
    });
    await expect(auth.authenticate({ email, password: 'registro-test-123' })).resolves.toEqual({
      kind: 'invalid-credentials',
    });
  });

  it('no persiste registros en almacenamiento del navegador', async () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const gateway = new InMemoryRegistrationGateway({ delayMs: 0 });

    await gateway.register({
      fullName: 'Ana Rivera',
      email: 'ana@example.test',
      password: 'registro-test-123',
    });

    expect(setItem).not.toHaveBeenCalled();
    setItem.mockRestore();
  });

  it('conserva únicamente el correo normalizado y descarta nombre y contraseña', async () => {
    const gateway = new InMemoryRegistrationGateway({ delayMs: 0 });

    await gateway.register({
      fullName: 'Ana Rivera',
      email: ' Ana@Example.test ',
      password: 'registro-test-123',
    });

    expect(Reflect.get(gateway, 'registeredEmails')).toEqual(new Set(['ana@example.test']));
  });

  it('una instancia nueva no hereda registros de una sesión anterior', async () => {
    const registration = new InMemoryRegistrationGateway({ delayMs: 0 });
    const nextSession = new InMemoryRegistrationGateway({ delayMs: 0 });
    const input = {
      fullName: 'Ana Rivera',
      email: 'ana@example.test',
      password: 'registro-test-123',
    };

    await registration.register(input);

    await expect(nextSession.register(input)).resolves.toEqual({ kind: 'created' });
  });
});
