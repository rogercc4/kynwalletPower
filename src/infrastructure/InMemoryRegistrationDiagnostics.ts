import type {
  RegistrationDiagnosticEvent,
  RegistrationDiagnostics,
  RegistrationDiagnosticsSnapshot,
  RegistrationOutcome,
  RegistrationReasonCode,
} from '@/application/ports/RegistrationDiagnostics';

const MAX_EVENTS = 100;

const createCounters = (): Record<RegistrationOutcome, number> => ({
  created: 0,
  invalid: 0,
  'email-already-registered': 0,
  unavailable: 0,
});

export class InMemoryRegistrationDiagnostics implements RegistrationDiagnostics {
  private readonly events: RegistrationDiagnosticEvent[] = [];
  private readonly counters = createCounters();

  record(outcome: RegistrationOutcome, reasonCode: RegistrationReasonCode): void {
    this.events.push({ event: 'registration.outcome', outcome, reasonCode });
    if (this.events.length > MAX_EVENTS) this.events.shift();
    this.counters[outcome] += 1;
  }

  getSnapshot(): RegistrationDiagnosticsSnapshot {
    return {
      events: this.events.map((event) => ({ ...event })),
      counters: { ...this.counters },
    };
  }
}
