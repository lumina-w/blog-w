import { Analytics } from '@vercel/analytics/next';
import type { Metadata } from 'next';

import { Footer } from '@/components/Footer';
import { Nav } from '@/components/Nav';
import { NavigationTransitions } from '@/components/NavigationTransitions';
import { ViewerProvider } from '@/components/ViewerProvider';
import { db } from '@/lib/db';
import { initials } from '@/lib/format';
import { getPublishedAuthors, getViewerState } from '@/lib/posts';
import { getCurrentUser } from '@/lib/session';
import { DEFAULT_OG_IMAGE, SITE, SITE_URL } from '@/lib/site';

import '@/styles/globals.css';

// Nav (sesión, notificaciones) y footer (autores) salen de la base en cada
// request. Además evita que `next build` intente prerenderizar páginas contra
// una base que en CI no existe.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: {
    default: `${SITE.name} · ${SITE.brand}`,
    template: `%s · ${SITE.name}`,
  },
  description: SITE.description,
  metadataBase: new URL(SITE_URL),
  icons: { icon: '/brand/logo.ico' },
  alternates: { types: { 'application/rss+xml': '/feed.xml' } },
  openGraph: {
    siteName: `${SITE.name} · ${SITE.brand}`,
    locale: 'es_CO',
    type: 'website',
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 675, alt: `${SITE.name} · ${SITE.brand}` }],
  },
  twitter: { card: 'summary_large_image' },
};

// Cabinet Grotesk + Switzer desde Fontshare, como indica el design system
// (licencia ITF Free Font: uso web permitido vía su CDN).
const FONTS_URL =
  'https://api.fontshare.com/v2/css?f[]=cabinet-grotesk@700,800&f[]=switzer@400,500,600&display=swap';

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  const [authors, viewer, unread] = await Promise.all([
    getPublishedAuthors(),
    getViewerState(user?.id),
    user ? db.notification.count({ where: { userId: user.id, read: false } }) : Promise.resolve(0),
  ]);

  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link rel="preconnect" href="https://cdn.fontshare.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={FONTS_URL} />
      </head>
      {/* Valores por defecto del panel de tweaks del prototipo: feed
          editorial, acento estándar, covers geométricos. */}
      <body className="density-editorial accent-standard cover-image">
        <ViewerProvider
          userId={user?.id ?? null}
          isAdmin={user?.isAdmin ?? false}
          bookmarks={viewer.bookmarks}
          likes={viewer.likes}
        >
          <NavigationTransitions />
          <Nav
            user={
              user
                ? {
                    name: user.name,
                    username: user.username,
                    avatar: user.avatar,
                    initials: initials(user.name),
                    isAdmin: user.isAdmin,
                  }
                : null
            }
            unread={unread}
          />
          <main id="main-content" className="with-nav">
            {children}
          </main>
          <Footer authors={authors} />
        </ViewerProvider>
        {process.env.NEXT_PUBLIC_VERCEL_ANALYTICS === 'true' && <Analytics />}
      </body>
    </html>
  );
}
