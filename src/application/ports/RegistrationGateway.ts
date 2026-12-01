import type { RegistrationErrors, RegistrationFormData } from '@/domain/registration';

export type NewAccount = Pick<RegistrationFormData, 'fullName' | 'email' | 'password'>;

export type RegistrationGatewayResult =
  { kind: 'created' } | { kind: 'email-already-registered' } | { kind: 'unavailable' };

export type RegisterAccountResult =
  RegistrationGatewayResult | { kind: 'invalid'; errors: RegistrationErrors };

export interface RegistrationGateway {
  register(input: NewAccount): Promise<RegistrationGatewayResult>;
}
