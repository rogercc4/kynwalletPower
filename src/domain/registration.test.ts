import { MESSAGES } from './messages';
import { validateRegistration } from './registration';

describe('validateRegistration (data-model.md)', () => {
  const valid = {
    fullName: 'Ana Rivera',
    email: 'ana@example.test',
    password: 'valid-pass-123',
    confirmPassword: 'valid-pass-123',
    acceptedTerms: true,
  };

  it('datos válidos → {}', () => {
    expect(validateRegistration(valid)).toEqual({});
  });

  it('campos vacíos → errores junto a cada campo y términos', () => {
    expect(
      validateRegistration({
        fullName: '',
        email: '',
        password: '',
        confirmPassword: '',
        acceptedTerms: false,
      }),
    ).toEqual({
      fullName: MESSAGES.FULL_NAME_REQUIRED,
      email: MESSAGES.EMAIL_REQUIRED,
      password: MESSAGES.PASSWORD_REQUIRED,
      confirmPassword: MESSAGES.CONFIRM_PASSWORD_REQUIRED,
      acceptedTerms: MESSAGES.TERMS_REQUIRED,
    });
  });

  it.each(['   ', '\t'])('nombre vacío después de trim (%j)', (fullName) => {
    expect(validateRegistration({ ...valid, fullName }).fullName).toBe(MESSAGES.FULL_NAME_REQUIRED);
  });

  it('nombre mayor de 80 caracteres tras trim → FULL_NAME_TOO_LONG', () => {
    expect(validateRegistration({ ...valid, fullName: ` ${'a'.repeat(81)} ` }).fullName).toBe(
      MESSAGES.FULL_NAME_TOO_LONG,
    );
  });

  it('acepta un nombre de exactamente 80 caracteres', () => {
    expect(validateRegistration({ ...valid, fullName: 'a'.repeat(80) })).toEqual({});
  });

  it.each(['usuario@', 'usuario.com', 'a@b.c', 'a b@c.com'])(
    'correo inválido (%s) → EMAIL_INVALID',
    (email) => {
      expect(validateRegistration({ ...valid, email }).email).toBe(MESSAGES.EMAIL_INVALID);
    },
  );

  it('correo mayor de 254 caracteres → EMAIL_INVALID', () => {
    const email = `${'a'.repeat(245)}@example.test`;
    expect(email.length).toBeGreaterThan(254);
    expect(validateRegistration({ ...valid, email }).email).toBe(MESSAGES.EMAIL_INVALID);
  });

  it('acepta un correo de exactamente 254 caracteres', () => {
    const email = `${'a'.repeat(241)}@example.test`;
    expect(email.length).toBe(254);
    expect(validateRegistration({ ...valid, email })).toEqual({});
  });

  it('correo con espacios periféricos se considera válido', () => {
    expect(validateRegistration({ ...valid, email: '  Ana@Example.test ' })).toEqual({});
  });

  it('contraseña menor de 8 caracteres → PASSWORD_TOO_SHORT', () => {
    expect(
      validateRegistration({ ...valid, password: '1234567', confirmPassword: '1234567' }).password,
    ).toBe(MESSAGES.PASSWORD_TOO_SHORT);
  });

  it('acepta contraseñas de exactamente 8 y 128 caracteres', () => {
    expect(
      validateRegistration({ ...valid, password: 'a'.repeat(8), confirmPassword: 'a'.repeat(8) }),
    ).toEqual({});
    expect(
      validateRegistration({
        ...valid,
        password: 'a'.repeat(128),
        confirmPassword: 'a'.repeat(128),
      }),
    ).toEqual({});
  });

  it('contraseña mayor de 128 caracteres → PASSWORD_TOO_LONG', () => {
    const password = 'x'.repeat(129);
    expect(validateRegistration({ ...valid, password, confirmPassword: password }).password).toBe(
      MESSAGES.PASSWORD_TOO_LONG,
    );
  });

  it('confirmación vacía → CONFIRM_PASSWORD_REQUIRED', () => {
    expect(validateRegistration({ ...valid, confirmPassword: '' }).confirmPassword).toBe(
      MESSAGES.CONFIRM_PASSWORD_REQUIRED,
    );
  });

  it('confirmación debe coincidir exactamente sin recortar contraseña', () => {
    expect(
      validateRegistration({
        ...valid,
        password: 'valid-pass-123 ',
        confirmPassword: 'valid-pass-123',
      }).confirmPassword,
    ).toBe(MESSAGES.PASSWORDS_DO_NOT_MATCH);
  });

  it('términos no aceptados → TERMS_REQUIRED', () => {
    expect(validateRegistration({ ...valid, acceptedTerms: false }).acceptedTerms).toBe(
      MESSAGES.TERMS_REQUIRED,
    );
  });
});
