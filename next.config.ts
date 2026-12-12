import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone',
  serverExternalPackages: ['sharp', 'node-cron'],
  experimental: {
    turbopackFileSystemCacheForDev: false,
    serverActions: {
      bodySizeLimit: '10mb',
      allowedOrigins: ['lojanabio.online', '*.lojanabio.online', 'noeflow.com', '*.noeflow.com', 'localhost:3000', 'localhost:3001'],
    },
  },
  typescript: {
    ignoreBuildErrors: true,
  },

  productionBrowserSourceMaps: false,

  async rewrites() {
    return [
      {
        source: '/',
        destination: '/biosite',
      },
    ];
  },
  
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains',
          },
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline' https://www.google-analytics.com https://ssl.google-analytics.com https://connect.facebook.net https://www.facebook.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src * blob: data:; font-src 'self' https://fonts.gstatic.com data:; connect-src *; frame-src *; media-src *;",
          },
        ],
      },
    ];
  },
  
  async rewrites() {
    return [
      {
        source: '/biosite',
        destination: '/admin/linknabio',
      },
      {
        source: '/biosite/login',
        destination: '/linknabio/login',
      },
      {
        source: '/biosite/cadastro',
        destination: '/linknabio/cadastro',
      },
      {
        source: '/biosite/criar',
        destination: '/linknabio/criar',
      },
      {
        source: '/biosite/planos',
        destination: '/linknabio/planos',
      },
      {
        source: '/biosite/pg',
        destination: '/linknabio/pg',
      },
      {
        source: '/biosite/pg/:pageSlug',
        destination: '/linknabio/pg/:pageSlug',
      },
      {
        source: '/biosite/config',
        destination: '/admin/linknabio/config',
      },
      {
        source: '/biosite/plans',
        destination: '/admin/linknabio/plans',
      },
      {
        source: '/biosite/clients',
        destination: '/admin/linknabio/clients',
      },
      {
        source: '/biosite/:slug',
        destination: '/linknabio/:slug',
      },
      {
        source: '/biosite/:slug/:subpath*',
        destination: '/linknabio/:slug/:subpath*',
      },
    ];
  },

  async redirects() {
    return [
      {
        source: '/admin/linknabio',
        destination: '/biosite',
        permanent: false,
      },
      {
        source: '/admin/linknabio/config',
        destination: '/biosite/config',
        permanent: false,
      },
      {
        source: '/admin/linknabio/plans',
        destination: '/biosite/plans',
        permanent: false,
      },
      {
        source: '/admin/linknabio/clients',
        destination: '/biosite/clients',
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
