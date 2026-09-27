import type { Metadata } from 'next';
import { Poppins, Raleway } from 'next/font/google';
import { Analytics } from '@vercel/analytics/react';

import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { Providers } from '@/components/Providers';
import { ReadingProgress } from '@/components/ReadingProgress';

import '@/styles/globals.css';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-heading',
});

const raleway = Raleway({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-body',
});

export const metadata: Metadata = {
  title: {
    default: 'Blog | Lúmina W',
    template: '%s | Blog Lúmina W',
  },
  description:
    'Ideas sobre desarrollo de software, SaaS, seguridad y producto. Por el equipo de Lúmina W.',
  metadataBase: new URL('https://blog.luminaw.co'),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={`${poppins.variable} ${raleway.variable}`}>
      <body>
        <Providers>
          <Navbar />
          <ReadingProgress />
          <main id="main-content">{children}</main>
          <Footer />
          {process.env.NEXT_PUBLIC_VERCEL_ANALYTICS === 'true' && <Analytics />}
        </Providers>
      </body>
    </html>
  );
}
