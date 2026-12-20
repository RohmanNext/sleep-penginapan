const path = require('path');

/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: path.join(__dirname, '../../'),
  serverExternalPackages: [
    '@prisma/client',
    'prisma',
    'nodemailer',
    'handlebars',
    'multer',
  ],
  allowedDevOrigins: [
    'ais-dev-pqr7vw2wnq4jrzrqlcawdw-431092219222.asia-southeast1.run.app',
    'ais-pre-pqr7vw2wnq4jrzrqlcawdw-431092219222.asia-southeast1.run.app',
    'ais-dev-rjpcb6d4igpqgu54ceqmav-431092219222.asia-southeast1.run.app',
    'ais-pre-rjpcb6d4igpqgu54ceqmav-431092219222.asia-southeast1.run.app',
    '*.asia-southeast1.run.app',
    '**.run.app',
    '*.run.app',
    'localhost:3000',
    '127.0.0.1:3000',
  ],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
      {
        protocol: 'https',
        hostname: 'googleusercontent.com',
      },
      {
        protocol: 'https',
        hostname: '*.googleusercontent.com',
      },
      {
        protocol: 'https',
        hostname: '*.supabase.co',
      },
      {
        protocol: 'https',
        hostname: '*.supabase.in',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains; preload',
          },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
