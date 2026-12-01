import { useRef, useState, type FormEvent } from 'react';
import type { RegisterAccount } from '@/application/registerAccount';
import type { RegistrationErrors, RegistrationFormData } from '@/domain/registration';
import { validateRegistration } from '@/domain/registration';
import { MESSAGES } from '@/domain/messages';
import { Alert } from '@/ui/components/Alert/Alert';
import { Button } from '@/ui/components/Button/Button';
import { Checkbox } from '@/ui/components/Checkbox/Checkbox';
import { Divider } from '@/ui/components/Divider/Divider';
import { PasswordField } from '@/ui/components/PasswordField/PasswordField';
import { SocialButton } from '@/ui/components/SocialButton/SocialButton';
import { TextField } from '@/ui/components/TextField/TextField';
import styles from './RegistrationForm.module.css';

type RegistrationFormProps = {
  registerAccount: RegisterAccount;
  onNavigate: (path: '/login', notice?: string) => void;
};

const initialValues: RegistrationFormData = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
  acceptedTerms: false,
};

export function RegistrationForm({ registerAccount, onNavigate }: RegistrationFormProps) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [generalError, setGeneralError] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const submittingRef = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);

  const change = <Field extends keyof RegistrationFormData>(
    field: Field,
    value: RegistrationFormData[Field],
  ) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({
      ...current,
      [field]: undefined,
      ...(field === 'password' ? { confirmPassword: undefined } : {}),
    }));
    setGeneralError(undefined);
  };

  const blur = (field: keyof RegistrationFormData) => {
    const error = validateRegistration(values)[field];
    setErrors((current) => ({ ...current, [field]: error }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current) return;

    const validationErrors = validateRegistration(values);
    setErrors(validationErrors);
    setGeneralError(undefined);
    setNotice(undefined);

    if (Object.keys(validationErrors).length > 0) {
      const firstInvalidField = Object.keys(validationErrors)[0];
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalidField}"]`)?.focus();
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    try {
      const result = await registerAccount(values);
      if (result.kind === 'created') {
        onNavigate('/login', MESSAGES.REGISTRATION_SUCCESS);
      } else if (result.kind === 'email-already-registered') {
        setErrors((current) => ({ ...current, email: MESSAGES.EMAIL_ALREADY_REGISTERED }));
      } else if (result.kind === 'invalid') {
        setErrors(result.errors);
      } else {
        setGeneralError(MESSAGES.REGISTRATION_UNAVAILABLE);
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const showComingSoon = () => setNotice(MESSAGES.COMING_SOON);

  return (
    <form ref={formRef} className={styles.form} noValidate onSubmit={handleSubmit}>
      <div className={styles.heading}>
        <h1 className={styles.title}>Crea tu cuenta</h1>
        <p className={styles.subtitle}>Regístrate para empezar a usar KynWallet</p>
      </div>

      <TextField
        label="Nombre completo"
        name="fullName"
        autoComplete="name"
        placeholder="Tu nombre completo"
        value={values.fullName}
        error={errors.fullName}
        onChange={(event) => change('fullName', event.target.value)}
        onBlur={() => blur('fullName')}
      />

      <TextField
        label="Correo electrónico"
        type="email"
        name="email"
        autoComplete="email"
        placeholder="tucorreo@ejemplo.com"
        value={values.email}
        error={errors.email}
        onChange={(event) => change('email', event.target.value)}
        onBlur={() => blur('email')}
      />

      <PasswordField
        label="Contraseña"
        name="password"
        autoComplete="new-password"
        placeholder="••••••••"
        value={values.password}
        error={errors.password}
        onChange={(event) => change('password', event.target.value)}
        onBlur={() => blur('password')}
      />

      <PasswordField
        label="Confirmar contraseña"
        name="confirmPassword"
        autoComplete="new-password"
        placeholder="••••••••"
        value={values.confirmPassword}
        error={errors.confirmPassword}
        onChange={(event) => change('confirmPassword', event.target.value)}
        onBlur={() => blur('confirmPassword')}
      />

      <div className={styles.terms}>
        <Checkbox
          label="Acepto los términos y condiciones"
          name="acceptedTerms"
          checked={values.acceptedTerms}
          onChange={(checked) => change('acceptedTerms', checked)}
          error={errors.acceptedTerms}
        />
      </div>

      {generalError && <Alert tone="error">{generalError}</Alert>}
      <Button type="submit" loading={submitting} loadingLabel="Creando cuenta…">
        Crear cuenta
      </Button>

      <Divider>o regístrate con</Divider>

      <div className={styles.social}>
        <SocialButton provider="Google" onClick={showComingSoon} />
        <SocialButton provider="Apple" onClick={showComingSoon} />
      </div>

      {notice && <Alert tone="info">{notice}</Alert>}

      <p className={styles.footer}>
        ¿Ya tienes cuenta?
        <Button variant="link" onClick={() => onNavigate('/login')}>
          Inicia sesión
        </Button>
      </p>
    </form>
  );
}
