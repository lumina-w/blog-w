import type { NextConfig } from 'next';

const supabaseHost = process.env.SUPABASE_URL
  ? new URL(process.env.SUPABASE_URL).hostname
  : undefined;

// Posts del sitio anterior en Astro (/<slug>) y de la primera versión en Next
// (/posts/<slug>): su contenido era en español, así que van a la versión en
// español, que ahora tiene el slug traducido. El resto de URLs anteriores a los
// idiomas (/posts/x, /category/ai...) las redirige el middleware.
const LEGACY_POSTS: Record<string, string> = {
  welcome: 'bienvenida',
  terracore: 'terracore',
  'forgotten-portal-pentesting-dockerlabs': 'portal-olvidado-pentesting-dockerlabs',
};

const nextConfig: NextConfig = {
  async redirects() {
    return Object.entries(LEGACY_POSTS).flatMap(([oldSlug, slug]) => [
      { source: `/${oldSlug}`, destination: `/articulos/${slug}`, permanent: true },
      ...(oldSlug === slug ? [] : [{ source: `/posts/${oldSlug}`, destination: `/articulos/${slug}`, permanent: true }]),
    ]);
  },
  images: {
    remotePatterns: [
      ...(supabaseHost
        ? [{ protocol: 'https' as const, hostname: supabaseHost }]
        : []),
      { protocol: 'https', hostname: 'avatars.githubusercontent.com' },
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
    ],
  },
};

export default nextConfig;
