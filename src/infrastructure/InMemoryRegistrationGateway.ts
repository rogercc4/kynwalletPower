import type { RegistrationGateway } from '@/application/ports/RegistrationGateway';
import type {
  NewAccount,
  RegistrationGatewayResult,
} from '@/application/ports/RegistrationGateway';
import { normalizeEmail } from '@/domain/validation';

const DEFAULT_DELAY_MS = 700;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export class InMemoryRegistrationGateway implements RegistrationGateway {
  private readonly registeredEmails = new Set<string>();
  private readonly delayMs: number;

  constructor(options: { delayMs?: number } = {}) {
    this.delayMs = options.delayMs ?? DEFAULT_DELAY_MS;
  }

  async register({ email }: NewAccount): Promise<RegistrationGatewayResult> {
    await wait(this.delayMs);
    const normalizedEmail = normalizeEmail(email);

    if (this.registeredEmails.has(normalizedEmail)) {
      return { kind: 'email-already-registered' };
    }

    this.registeredEmails.add(normalizedEmail);
    return { kind: 'created' };
  }
}
