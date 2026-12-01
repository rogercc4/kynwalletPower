import type { RegisterAccountResult, RegistrationGateway } from './ports/RegistrationGateway';
import type {
  RegistrationDiagnostics,
  RegistrationReasonCode,
} from './ports/RegistrationDiagnostics';
import type { RegistrationFormData } from '@/domain/registration';
import { validateRegistration } from '@/domain/registration';
import { normalizeEmail } from '@/domain/validation';

export type RegisterAccount = (data: RegistrationFormData) => Promise<RegisterAccountResult>;

export function createRegisterAccount(
  gateway: RegistrationGateway,
  diagnostics: RegistrationDiagnostics,
): RegisterAccount {
  return async (data) => {
    const errors = validateRegistration(data);
    if (Object.keys(errors).length > 0) {
      diagnostics.record('invalid', 'validation');
      return { kind: 'invalid', errors };
    }

    let result: Awaited<ReturnType<RegistrationGateway['register']>>;
    try {
      result = await gateway.register({
        fullName: data.fullName.trim(),
        email: normalizeEmail(data.email),
        password: data.password,
      });
    } catch {
      result = { kind: 'unavailable' };
    }

    const reasonCode: RegistrationReasonCode =
      result.kind === 'created'
        ? 'success'
        : result.kind === 'email-already-registered'
          ? 'duplicate-email'
          : 'gateway-error';
    diagnostics.record(result.kind, reasonCode);
    return result;
  };
}
