import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event';
import { expectNoA11yViolations } from '@/test/a11y';
import { createAuthStub } from '@/test/authStub';
import { TEST_ACCOUNT } from '@/test/fixtures';
import { MESSAGES } from '@/domain/messages';
import type { RegisterAccount } from '@/application/registerAccount';
import { App } from './App';

beforeEach(() => {
  window.history.replaceState({}, '', '/');
});

describe('App · accesibilidad de la pantalla completa (FR-015, SC-005)', () => {
  it('vista de login sin violaciones', async () => {
    const { container } = render(
      <App authenticate={createAuthStub().authenticate} registerAccount={vi.fn()} />,
    );
    await expectNoA11yViolations(container);
  });

  it('vista de login con errores visibles sin violaciones', async () => {
    const { container } = render(
      <App authenticate={createAuthStub().authenticate} registerAccount={vi.fn()} />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    await userEvent.click(screen.getByRole('button', { name: 'Google' }));
    await expectNoA11yViolations(container);
  });

  it('vista de bienvenida sin violaciones', async () => {
    const { container } = render(
      <App authenticate={createAuthStub().authenticate} registerAccount={vi.fn()} />,
    );
    await userEvent.type(screen.getByLabelText('Correo electrónico'), TEST_ACCOUNT.email);
    await userEvent.type(screen.getByLabelText('Contraseña'), TEST_ACCOUNT.password);
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    await screen.findByRole('heading', { name: /Bienvenido,/ });
    await expectNoA11yViolations(container);
  });

  it('conserva el login en / y /login', () => {
    const props = {
      authenticate: createAuthStub().authenticate,
      registerAccount: vi.fn(),
    };
    const { unmount } = render(<App {...props} />);
    expect(screen.getByRole('heading', { name: 'Bienvenido de nuevo' })).toBeVisible();
    unmount();

    window.history.replaceState({}, '', '/login');
    render(<App {...props} />);
    expect(screen.getByRole('heading', { name: 'Bienvenido de nuevo' })).toBeVisible();
  });

  it('registra, navega a /login y anuncia el éxito sin alterar autenticación', async () => {
    const registerAccount: RegisterAccount = vi.fn().mockResolvedValue({ kind: 'created' });
    const authenticate = createAuthStub().authenticate;
    window.history.replaceState({}, '', '/registro');
    const { container } = render(
      <App authenticate={authenticate} registerAccount={registerAccount} />,
    );
    const user = userEvent.setup();

    await user.type(screen.getByLabelText('Nombre completo'), 'Ana Rivera');
    await user.type(screen.getByLabelText('Correo electrónico'), 'ana.rivera@example.test');
    await user.type(
      screen.getByLabelText('Contraseña', { selector: 'input' }),
      'registro-test-123',
    );
    await user.type(
      screen.getByLabelText('Confirmar contraseña', { selector: 'input' }),
      'registro-test-123',
    );
    await user.click(screen.getByRole('checkbox', { name: /términos y condiciones/ }));
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(await screen.findByRole('status')).toHaveTextContent(MESSAGES.REGISTRATION_SUCCESS);
    expect(window.location.pathname).toBe('/login');
    expect(screen.getByRole('heading', { name: 'Bienvenido de nuevo' })).toBeVisible();
    await expectNoA11yViolations(container);
  });

  it('ante un fallo conserva el registro y permite reintentar', async () => {
    const registerAccount: RegisterAccount = vi
      .fn()
      .mockResolvedValueOnce({ kind: 'unavailable' })
      .mockResolvedValueOnce({ kind: 'created' });
    window.history.replaceState({}, '', '/registro');
    const { container } = render(
      <App authenticate={createAuthStub().authenticate} registerAccount={registerAccount} />,
    );
    const user = userEvent.setup();

    await user.type(screen.getByLabelText('Nombre completo'), 'Ana Rivera');
    await user.type(screen.getByLabelText('Correo electrónico'), 'ana.rivera@example.test');
    await user.type(
      screen.getByLabelText('Contraseña', { selector: 'input' }),
      'registro-test-123',
    );
    await user.type(
      screen.getByLabelText('Confirmar contraseña', { selector: 'input' }),
      'registro-test-123',
    );
    await user.click(screen.getByRole('checkbox', { name: /términos y condiciones/ }));
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(MESSAGES.REGISTRATION_UNAVAILABLE);
    expect(window.location.pathname).toBe('/registro');
    expect(screen.getByLabelText('Correo electrónico')).toHaveValue('ana.rivera@example.test');
    expect(screen.getByLabelText('Contraseña', { selector: 'input' })).toHaveValue(
      'registro-test-123',
    );
    await expectNoA11yViolations(container);

    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    expect(await screen.findByRole('status')).toHaveTextContent(MESSAGES.REGISTRATION_SUCCESS);
    expect(window.location.pathname).toBe('/login');
  });

  it('el enlace navega a /login y atrás/adelante restauran las rutas', async () => {
    window.history.pushState({}, '', '/registro');
    render(<App authenticate={createAuthStub().authenticate} registerAccount={vi.fn()} />);
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'Inicia sesión' }));
    expect(window.location.pathname).toBe('/login');
    expect(screen.getByRole('heading', { name: 'Bienvenido de nuevo' })).toBeVisible();

    window.history.back();
    await waitFor(() => expect(window.location.pathname).toBe('/registro'));
    expect(screen.getByRole('heading', { name: 'Crea tu cuenta' })).toBeVisible();

    window.history.forward();
    await waitFor(() => expect(window.location.pathname).toBe('/login'));
    expect(screen.getByRole('heading', { name: 'Bienvenido de nuevo' })).toBeVisible();
  });
});
