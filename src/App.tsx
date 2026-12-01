import { useEffect, useState } from 'react';
import type { RegisterAccount } from '@/application/registerAccount';
import type { Authenticate } from '@/application/authenticate';
import { LoginForm } from '@/ui/features/login/LoginForm';
import { LoginScreen } from '@/ui/features/login/LoginScreen';
import { RegistrationForm } from '@/ui/features/registration/RegistrationForm';
import { RegistrationScreen } from '@/ui/features/registration/RegistrationScreen';

type AppProps = {
  authenticate: Authenticate;
  registerAccount: RegisterAccount;
};

export function App({ authenticate, registerAccount }: AppProps) {
  const [path, setPath] = useState(() => window.location.pathname);
  const [successMessage, setSuccessMessage] = useState<string>();

  useEffect(() => {
    const handlePopState = () => setPath(window.location.pathname);
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (nextPath: '/login', notice?: string) => {
    window.history.pushState({}, '', nextPath);
    setPath(nextPath);
    setSuccessMessage(notice);
  };

  if (path === '/registro') {
    return (
      <RegistrationScreen>
        <RegistrationForm registerAccount={registerAccount} onNavigate={navigate} />
      </RegistrationScreen>
    );
  }

  return (
    <LoginScreen>
      <LoginForm authenticate={authenticate} successMessage={successMessage} />
    </LoginScreen>
  );
}
