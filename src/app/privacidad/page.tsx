import type { Metadata } from 'next';
import Link from 'next/link';

import { LegalPage } from '@/components/LegalPage';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Política de privacidad',
  description: 'Qué datos guarda el blog de Lúmina W, para qué los usa y cómo puedes ejercer tus derechos.',
};

export default function PrivacyPage() {
  return (
    <LegalPage
      kicker="Legal"
      title={
        <>
          Política de <em>privacidad</em>.
        </>
      }
    >
      <p>
        Esta política explica qué datos personales trata el blog de {SITE.brand} (blog.luminaw.co), para qué los usa y
        cómo puedes ejercer tus derechos. Se rige por la Ley 1581 de 2012 y sus decretos reglamentarios, de Colombia.
      </p>

      <h2 id="responsable">Quién es el responsable</h2>
      <p>
        {SITE.brand}, con sede en {SITE.location}. Puedes escribirnos a{' '}
        <a href={`mailto:${SITE.email}`}>{SITE.email}</a> o por <a href={SITE.whatsapp}>WhatsApp</a>.
      </p>

      <h2 id="datos">Qué datos tratamos y para qué</h2>
      <ul>
        <li>
          <strong>Tu cuenta:</strong> nombre, usuario y correo. Con contraseña, guardamos solo un hash (bcrypt), nunca
          la contraseña. Opcionalmente, foto, rol, bio y enlaces. Los usamos para crear y mantener tu cuenta, dejarte
          iniciar sesión y mostrar tu perfil.
        </li>
        <li>
          <strong>Si entras con Google, GitHub o LinkedIn:</strong> recibimos tu nombre, tu correo (ya verificado por el
          proveedor) y tu foto. No publicamos nada en esos servicios.
        </li>
        <li>
          <strong>Lo que publicas:</strong> posts, comentarios, likes, guardados y a quién sigues. Los posts y
          comentarios publicados son públicos y se muestran con tu nombre y usuario. Los borradores y los guardados no.
        </li>
        <li>
          <strong>Imágenes que subes:</strong> portadas, fotos de perfil e imágenes dentro de tus posts.
        </li>
        <li>
          <strong>Newsletter:</strong> el correo que dejas en el formulario, para enviarte los posts nuevos. Puedes
          darte de baja desde el enlace de cada correo.
        </li>
        <li>
          <strong>Correos del servicio:</strong> verificación de la cuenta, restablecimiento de contraseña y avisos de
          respuestas, seguidores y guardados.
        </li>
        <li>
          <strong>Datos técnicos:</strong> tu dirección IP, que usamos de forma temporal para limitar la frecuencia de
          acciones (registro, inicio de sesión, comentarios) y frenar abusos.
        </li>
      </ul>

      <h2 id="cookies">Cookies</h2>
      <p>
        Usamos solo las cookies necesarias para que funcione tu sesión y para proteger el inicio de sesión. No usamos
        cookies de publicidad. El blog puede medir visitas con Vercel Web Analytics, que no usa cookies ni te
        identifica.
      </p>

      <h2 id="proveedores">Con quién compartimos datos</h2>
      <p>No vendemos tus datos. Usamos proveedores que los tratan por nuestra cuenta para que el blog funcione:</p>
      <ul>
        <li>
          <strong>Vercel:</strong> hosting del sitio.
        </li>
        <li>
          <strong>Supabase:</strong> base de datos y almacenamiento de imágenes.
        </li>
        <li>
          <strong>Brevo:</strong> envío de correos y de la newsletter.
        </li>
        <li>
          <strong>Google, GitHub y LinkedIn:</strong> solo si eliges entrar con ellos.
        </li>
        <li>
          <strong>Fontshare:</strong> tipografías; su servidor recibe tu IP cuando se cargan.
        </li>
      </ul>
      <p>
        Algunos de estos proveedores procesan datos fuera de Colombia. Al crear tu cuenta o suscribirte autorizas esa
        transferencia.
      </p>

      <h2 id="derechos">Tus derechos</h2>
      <p>Como titular de los datos puedes, en cualquier momento:</p>
      <ul>
        <li>Conocer, actualizar y rectificar tus datos.</li>
        <li>Pedir prueba de la autorización que nos diste.</li>
        <li>Saber cómo usamos tus datos.</li>
        <li>Revocar la autorización y pedir que eliminemos tus datos.</li>
        <li>
          Presentar quejas ante la Superintendencia de Industria y Comercio (SIC) si crees que incumplimos la ley.
        </li>
      </ul>
      <p>
        Edita tu perfil y tu contraseña desde <Link href="/me">tu cuenta</Link>. Para lo demás, escríbenos a{' '}
        <a href={`mailto:${SITE.email}`}>{SITE.email}</a> desde el correo de tu cuenta. Respondemos las consultas en
        máximo 10 días hábiles y los reclamos en máximo 15 días hábiles.
      </p>

      <h2 id="conservacion">Cuánto tiempo los guardamos</h2>
      <p>
        Mientras tengas cuenta o estés suscrito. Si nos pides eliminarla, borramos tu cuenta y todo lo que hay en ella:
        posts, comentarios, likes, guardados e imágenes. Las copias de seguridad de nuestros proveedores pueden
        conservar esos datos por un tiempo limitado.
      </p>

      <h2 id="seguridad">Seguridad</h2>
      <p>
        Guardamos las contraseñas con hash, limitamos los intentos de acceso, bloqueamos la cuenta tras varios intentos
        fallidos y cerramos tus sesiones abiertas cuando cambias o restableces la contraseña. Ningún sistema es
        infalible; si detectas un problema de seguridad, escríbenos.
      </p>

      <h2 id="menores">Menores de edad</h2>
      <p>
        El blog no está dirigido a menores de edad. Si crees que un menor creó una cuenta, escríbenos y la eliminamos.
      </p>

      <h2 id="cambios">Cambios</h2>
      <p>
        Si esta política cambia, publicaremos la nueva versión aquí con su fecha de actualización. Los términos de uso
        del blog están en <Link href="/terminos">Términos y condiciones</Link>.
      </p>
    </LegalPage>
  );
}
