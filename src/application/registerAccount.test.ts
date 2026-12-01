import { MESSAGES } from '@/domain/messages';
import { TEST_REGISTRATION } from '@/test/fixtures';
import { createRegisterAccount } from './registerAccount';
import type { RegistrationGateway } from './ports/RegistrationGateway';

const createDiagnostics = () => ({
  record: vi.fn(),
  getSnapshot: vi.fn(() => ({
    events: [],
    counters: { created: 0, invalid: 0, 'email-already-registered': 0, unavailable: 0 },
  })),
});

describe('createRegisterAccount', () => {
  it('valida y entrega los datos normalizados al gateway', async () => {
    const gateway: RegistrationGateway = {
      register: vi.fn().mockResolvedValue({ kind: 'created' }),
    };
    const diagnostics = createDiagnostics();
    const registerAccount = createRegisterAccount(gateway, diagnostics);

    await expect(
      registerAccount({
        ...TEST_REGISTRATION,
        fullName: ' Ana Rivera ',
        email: ' ANA@EXAMPLE.TEST ',
      }),
    ).resolves.toEqual({ kind: 'created' });
    expect(gateway.register).toHaveBeenCalledWith({
      fullName: 'Ana Rivera',
      email: 'ana@example.test',
      password: TEST_REGISTRATION.password,
    });
    expect(diagnostics.record).toHaveBeenCalledWith('created', 'success');
  });

  it('no llama al gateway cuando los datos son inválidos', async () => {
    const gateway: RegistrationGateway = {
      register: vi.fn().mockResolvedValue({ kind: 'created' }),
    };
    const diagnostics = createDiagnostics();
    const registerAccount = createRegisterAccount(gateway, diagnostics);

    await expect(
      registerAccount({ ...TEST_REGISTRATION, password: 'short', confirmPassword: 'short' }),
    ).resolves.toEqual({
      kind: 'invalid',
      errors: { password: MESSAGES.PASSWORD_TOO_SHORT },
    });
    expect(gateway.register).not.toHaveBeenCalled();
    expect(diagnostics.record).toHaveBeenCalledWith('invalid', 'validation');
  });

  it('mapea los resultados del puerto', async () => {
    const gateway: RegistrationGateway = {
      register: vi.fn().mockResolvedValue({ kind: 'email-already-registered' }),
    };
    const diagnostics = createDiagnostics();

    await expect(createRegisterAccount(gateway, diagnostics)(TEST_REGISTRATION)).resolves.toEqual({
      kind: 'email-already-registered',
    });
    expect(diagnostics.record).toHaveBeenCalledWith('email-already-registered', 'duplicate-email');
  });

  it('convierte una excepción del gateway en unavailable sin propagar detalles', async () => {
    const gateway: RegistrationGateway = {
      register: vi.fn().mockRejectedValue(new Error('internal detail')),
    };
    const diagnostics = createDiagnostics();

    await expect(createRegisterAccount(gateway, diagnostics)(TEST_REGISTRATION)).resolves.toEqual({
      kind: 'unavailable',
    });
    expect(diagnostics.record).toHaveBeenCalledWith('unavailable', 'gateway-error');
  });
});
