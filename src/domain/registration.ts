import {
  isValidEmail,
  isValidPasswordLength,
  normalizeEmail,
  PASSWORD_MIN_LENGTH,
} from './validation';
import { MESSAGES } from './messages';

const FULL_NAME_MAX_LENGTH = 80;

export type RegistrationFormData = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
};

export type RegistrationErrors = Partial<Record<keyof RegistrationFormData, string>>;

export function validateRegistration(data: RegistrationFormData): RegistrationErrors {
  const errors: RegistrationErrors = {};
  const fullName = data.fullName.trim();
  const email = normalizeEmail(data.email);

  if (fullName === '') {
    errors.fullName = MESSAGES.FULL_NAME_REQUIRED;
  } else if (fullName.length > FULL_NAME_MAX_LENGTH) {
    errors.fullName = MESSAGES.FULL_NAME_TOO_LONG;
  }

  if (email === '') {
    errors.email = MESSAGES.EMAIL_REQUIRED;
  } else if (!isValidEmail(email)) {
    errors.email = MESSAGES.EMAIL_INVALID;
  }

  if (data.password === '') {
    errors.password = MESSAGES.PASSWORD_REQUIRED;
  } else if (!isValidPasswordLength(data.password)) {
    errors.password =
      data.password.length < PASSWORD_MIN_LENGTH
        ? MESSAGES.PASSWORD_TOO_SHORT
        : MESSAGES.PASSWORD_TOO_LONG;
  }

  if (data.confirmPassword === '') {
    errors.confirmPassword = MESSAGES.CONFIRM_PASSWORD_REQUIRED;
  } else if (data.confirmPassword !== data.password) {
    errors.confirmPassword = MESSAGES.PASSWORDS_DO_NOT_MATCH;
  }

  if (!data.acceptedTerms) {
    errors.acceptedTerms = MESSAGES.TERMS_REQUIRED;
  }

  return errors;
}
