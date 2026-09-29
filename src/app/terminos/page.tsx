import type { Metadata } from 'next';
import Link from 'next/link';

import { LegalPage } from '@/components/LegalPage';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Términos y condiciones',
  description: 'Reglas para usar el blog de Lúmina W: cuentas, publicación de posts, comentarios y moderación.',
};

export default function TermsPage() {
  return (
    <LegalPage
      kicker="Legal"
      title={
        <>
          Términos y <em>condiciones</em>.
        </>
      }
    >
      <p>
        Estos términos regulan el uso del blog de {SITE.brand} (blog.luminaw.co). Al crear una cuenta o usar el blog
        aceptas estas reglas y la <Link href="/privacidad">Política de privacidad</Link>.
      </p>

      <h2 id="cuentas">Tu cuenta</h2>
      <ul>
        <li>Da datos verdaderos y mantén tu correo al día.</li>
        <li>
          Cuida tu contraseña. Lo que se haga con tu cuenta lo hiciste tú, salvo que nos avises de un acceso ajeno.
        </li>
        <li>Puedes pedir que eliminemos tu cuenta cuando quieras, escribiendo a {SITE.email}.</li>
      </ul>

      <h2 id="posts">Publicar posts</h2>
      <p>
        Cualquier cuenta puede escribir posts, pero ninguno se publica sin aprobación de la administración. Puede
        aprobarlo, devolverlo con una nota para que lo ajustes o no publicarlo. Si editas un post ya publicado, vuelve a
        revisión y sale del aire hasta que se apruebe de nuevo.
      </p>

      <h2 id="comentarios">Comentarios</h2>
      <p>
        Los comentarios pasan por una revisión automática: los que contienen ciertos términos o demasiados enlaces
        quedan retenidos hasta que la administración los aprueba o los rechaza. La administración puede eliminar
        cualquier comentario.
      </p>

      <h2 id="contenido">Tu contenido</h2>
      <p>
        Lo que escribes sigue siendo tuyo. Al publicarlo nos das una licencia gratuita y no exclusiva para mostrarlo en
        el blog, en su feed RSS y en las vistas previas al compartirlo, mientras esté publicado. Declaras que eres el
        autor o tienes permiso para publicarlo y que no infringe derechos de nadie.
      </p>

      <h2 id="reglas">Reglas de uso</h2>
      <p>No publiques ni hagas lo siguiente:</p>
      <ul>
        <li>Contenido ilegal, engañoso, discriminatorio, de acoso o sexualmente explícito.</li>
        <li>Spam, publicidad no autorizada o enlaces con fines engañosos.</li>
        <li>Datos privados de otras personas o suplantación de identidad.</li>
        <li>
          Instrucciones o material para atacar sistemas ajenos sin autorización. El contenido de seguridad con fines
          educativos y defensivos es bienvenido.
        </li>
        <li>Intentos de vulnerar el sitio, saltarte los límites de uso o extraer datos de forma abusiva.</li>
      </ul>

      <h2 id="suspension">Suspensión y eliminación</h2>
      <p>
        Podemos retirar contenido, suspender o eliminar cuentas que incumplan estos términos. Una cuenta suspendida no
        puede iniciar sesión ni actuar en el blog. Eliminar una cuenta borra también su contenido.
      </p>

      <h2 id="propiedad">Propiedad del sitio</h2>
      <p>
        La marca {SITE.brand}, el diseño y el código del sitio son de {SITE.brand}. Los posts y comentarios son de sus
        autores.
      </p>

      <h2 id="garantias">Sin garantías</h2>
      <p>
        El blog se ofrece tal cual. Los contenidos técnicos son informativos y no reemplazan asesoría profesional. En lo
        que la ley permita, {SITE.brand} no responde por daños derivados del uso del blog ni de los enlaces a sitios de
        terceros.
      </p>

      <h2 id="cambios">Cambios</h2>
      <p>Si estos términos cambian, publicaremos la nueva versión aquí con su fecha de actualización.</p>

      <h2 id="ley">Ley aplicable</h2>
      <p>
        Estos términos se rigen por las leyes de la República de Colombia. Cualquier controversia se somete a los jueces
        competentes de {SITE.location.split(',')[0]}.
      </p>

      <h2 id="contacto">Contacto</h2>
      <p>
        <a href={`mailto:${SITE.email}`}>{SITE.email}</a> · <a href={SITE.whatsapp}>WhatsApp</a> · {SITE.location}.
      </p>
    </LegalPage>
  );
}
