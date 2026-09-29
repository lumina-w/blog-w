import type { NextConfig } from 'next';

const supabaseHost = process.env.SUPABASE_URL
  ? new URL(process.env.SUPABASE_URL).hostname
  : undefined;

// Rutas del sitio anterior en Astro (/<slug>) a su URL nueva.
const ASTRO_POSTS = ['welcome', 'terracore', 'forgotten-portal-pentesting-dockerlabs'];

const nextConfig: NextConfig = {
  async redirects() {
    return ASTRO_POSTS.map((slug) => ({ source: `/${slug}`, destination: `/posts/${slug}`, permanent: true }));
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
