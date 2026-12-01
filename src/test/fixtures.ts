import type { DemoAccount } from '@/domain/auth';

/** Cuenta ficticia exclusiva de pruebas; no corresponde a ningún sistema real (research.md R4). */
export const TEST_ACCOUNT: DemoAccount = {
  email: 'steven.luna@example.test',
  password: 'fixture-pass-01',
  displayName: 'Steven Luna',
};

/** Datos ficticios exclusivos de pruebas; nunca usar credenciales reales. */
export const TEST_REGISTRATION = {
  fullName: 'Ana Rivera',
  email: 'ana.rivera@example.test',
  password: 'registro-test-123',
  confirmPassword: 'registro-test-123',
  acceptedTerms: true,
};
