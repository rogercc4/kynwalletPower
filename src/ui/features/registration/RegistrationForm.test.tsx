import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { RegisterAccountResult } from '@/application/ports/RegistrationGateway';
import { MESSAGES } from '@/domain/messages';
import { expectNoA11yViolations } from '@/test/a11y';
import { TEST_REGISTRATION } from '@/test/fixtures';
import type { RegisterAccount } from '@/application/registerAccount';
import { RegistrationForm } from './RegistrationForm';

async function fillValidForm() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Nombre completo'), TEST_REGISTRATION.fullName);
  await user.type(screen.getByLabelText('Correo electrónico'), TEST_REGISTRATION.email);
  await user.type(
    screen.getByLabelText('Contraseña', { selector: 'input' }),
    TEST_REGISTRATION.password,
  );
  await user.type(
    screen.getByLabelText('Confirmar contraseña', { selector: 'input' }),
    TEST_REGISTRATION.confirmPassword,
  );
  await user.click(screen.getByRole('checkbox', { name: /términos y condiciones/ }));
  return user;
}

describe('RegistrationForm · envío', () => {
  it('envía los datos válidos y navega tras la confirmación', async () => {
    const registerAccount: RegisterAccount = vi.fn().mockResolvedValue({ kind: 'created' });
    const onNavigate = vi.fn();
    render(<RegistrationForm registerAccount={registerAccount} onNavigate={onNavigate} />);
    const user = await fillValidForm();

    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(registerAccount).toHaveBeenCalledWith(TEST_REGISTRATION);
    expect(onNavigate).toHaveBeenCalledWith('/login', expect.any(String));
  }, 15_000);

  it('muestra carga e impide envíos duplicados', async () => {
    let resolveRegistration!: (result: RegisterAccountResult) => void;
    const registerAccount: RegisterAccount = vi.fn(
      () =>
        new Promise<RegisterAccountResult>((resolve) => {
          resolveRegistration = resolve;
        }),
    );
    render(<RegistrationForm registerAccount={registerAccount} onNavigate={vi.fn()} />);
    const user = await fillValidForm();

    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    expect(screen.getByRole('button', { name: 'Creando cuenta…' })).toBeDisabled();
    expect(registerAccount).toHaveBeenCalledOnce();

    resolveRegistration({ kind: 'created' });
  });
});

describe('RegistrationForm · validación accesible (FR-004–FR-009, FR-018, FR-020)', () => {
  it('muestra errores inline para todos los campos y bloquea el envío', async () => {
    const registerAccount: RegisterAccount = vi.fn();
    const { container } = render(
      <RegistrationForm registerAccount={registerAccount} onNavigate={vi.fn()} />,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(screen.getByText(MESSAGES.FULL_NAME_REQUIRED)).toBeVisible();
    expect(screen.getByText(MESSAGES.EMAIL_REQUIRED)).toBeVisible();
    expect(screen.getByText(MESSAGES.PASSWORD_REQUIRED)).toBeVisible();
    expect(screen.getByText(MESSAGES.CONFIRM_PASSWORD_REQUIRED)).toBeVisible();
    expect(screen.getByText(MESSAGES.TERMS_REQUIRED)).toBeVisible();
    expect(registerAccount).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Nombre completo')).toHaveFocus();
    await expectNoA11yViolations(container);
  });

  it('valida formato de correo, límite de contraseña y coincidencia', async () => {
    const registerAccount: RegisterAccount = vi.fn();
    render(<RegistrationForm registerAccount={registerAccount} onNavigate={vi.fn()} />);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText('Nombre completo'), 'Ana Rivera');
    await user.type(screen.getByLabelText('Correo electrónico'), 'correo-inválido');
    await user.type(screen.getByLabelText('Contraseña', { selector: 'input' }), '1234567');
    await user.type(
      screen.getByLabelText('Confirmar contraseña', { selector: 'input' }),
      'distinta',
    );
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(screen.getByText(MESSAGES.EMAIL_INVALID)).toBeVisible();
    expect(screen.getByText(MESSAGES.PASSWORD_TOO_SHORT)).toBeVisible();
    expect(screen.getByText(MESSAGES.PASSWORDS_DO_NOT_MATCH)).toBeVisible();
    expect(registerAccount).not.toHaveBeenCalled();
  });

  it('valida al salir del campo y retira el error cuando se corrige', async () => {
    render(<RegistrationForm registerAccount={vi.fn()} onNavigate={vi.fn()} />);
    const user = userEvent.setup();
    const email = screen.getByLabelText('Correo electrónico');

    await user.click(email);
    await user.tab();
    expect(screen.getByText(MESSAGES.EMAIL_REQUIRED)).toBeVisible();
    await user.type(email, TEST_REGISTRATION.email);
    expect(screen.queryByText(MESSAGES.EMAIL_REQUIRED)).not.toBeInTheDocument();
  });

  it('muestra el correo duplicado junto al campo y conserva el formulario', async () => {
    const registerAccount: RegisterAccount = vi
      .fn()
      .mockResolvedValue({ kind: 'email-already-registered' });
    const onNavigate = vi.fn();
    render(<RegistrationForm registerAccount={registerAccount} onNavigate={onNavigate} />);
    const user = await fillValidForm();

    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    const email = screen.getByLabelText('Correo electrónico');
    expect(await screen.findByText(MESSAGES.EMAIL_ALREADY_REGISTERED)).toBeVisible();
    expect(email).toHaveAccessibleDescription(MESSAGES.EMAIL_ALREADY_REGISTERED);
    expect(email).toHaveAttribute('aria-invalid', 'true');
    expect(onNavigate).not.toHaveBeenCalled();
  });

  it('permite completar los controles con teclado en orden', async () => {
    render(<RegistrationForm registerAccount={vi.fn()} onNavigate={vi.fn()} />);
    const user = userEvent.setup();
    await user.tab();
    expect(screen.getByLabelText('Nombre completo')).toHaveFocus();
    await user.tab();
    expect(screen.getByLabelText('Correo electrónico')).toHaveFocus();
    await user.tab();
    expect(screen.getByLabelText('Contraseña', { selector: 'input' })).toHaveFocus();
    await user.tab();
    expect(screen.getAllByRole('button', { name: 'Mostrar contraseña' })[0]).toHaveFocus();
    await user.tab();
    expect(screen.getByLabelText('Confirmar contraseña', { selector: 'input' })).toHaveFocus();
    await user.tab();
    expect(screen.getAllByRole('button', { name: 'Mostrar contraseña' })[1]).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('checkbox', { name: /términos y condiciones/ })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Crear cuenta' })).toHaveFocus();
  });
});

describe('RegistrationForm · acciones de navegación y opciones sociales', () => {
  it('Google y Apple anuncian «Próximamente» sin navegar', async () => {
    const onNavigate = vi.fn();
    render(<RegistrationForm registerAccount={vi.fn()} onNavigate={onNavigate} />);
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'Google' }));
    expect(screen.getByRole('status')).toHaveTextContent('Próximamente');
    await user.click(screen.getByRole('button', { name: 'Apple' }));
    expect(screen.getByRole('status')).toHaveTextContent('Próximamente');
    expect(onNavigate).not.toHaveBeenCalled();
  });
});
