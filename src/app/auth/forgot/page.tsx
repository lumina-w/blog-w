import type { Metadata } from 'next';
import Link from 'next/link';

import { AuthShell } from '@/components/auth/AuthShell';
import { ForgotForm } from '@/components/auth/ForgotForm';

export const metadata: Metadata = { title: 'Restablecer contraseña', robots: { index: false } };

export default function ForgotPage() {
  return (
    <AuthShell
      kicker="Cuenta"
      title={
        <>
          ¿Olvidaste tu <em>contraseña</em>?
        </>
      }
      sub="Escribe el correo de tu cuenta y te enviamos un link para elegir una nueva."
      foot={<Link href="/auth/signin">Volver a iniciar sesión</Link>}
    >
      <ForgotForm />
    </AuthShell>
  );
}
