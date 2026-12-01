export type RegistrationOutcome =
  'created' | 'invalid' | 'email-already-registered' | 'unavailable';

export type RegistrationReasonCode = 'validation' | 'duplicate-email' | 'gateway-error' | 'success';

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
