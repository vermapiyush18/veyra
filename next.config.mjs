/** @type {import('next').NextConfig} */

let supabaseOrigin = '';
try {
  supabaseOrigin = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin : '';
} catch {
  supabaseOrigin = '';
}

const connectSources = ["'self'", 'blob:', 'data:', ...(supabaseOrigin ? [supabaseOrigin] : [])];
const imageSources = ["'self'", 'data:', 'blob:', ...(supabaseOrigin ? [supabaseOrigin] : [])];
const remotePatterns = supabaseOrigin
  ? (() => {
      const url = new URL(supabaseOrigin);
      return [{ protocol: url.protocol === 'https:' ? 'https' : 'http', hostname: url.hostname, port: url.port || undefined }];
    })()
  : [];
const scriptSources = [
  "'self'",
  "'unsafe-inline'",
  ...(process.env.NODE_ENV === 'development' ? ["'unsafe-eval'"] : []),
];
const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  `script-src ${scriptSources.join(' ')}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src ${imageSources.join(' ')}`,
  "font-src 'self' data:",
  `connect-src ${connectSources.join(' ')}`,
  "media-src 'self' blob:",
  "worker-src 'self' blob:",
  // All assets are same-origin ('self'). Omitting upgrade-insecure-requests
  // keeps local HTTP sessions and Next.js route prefetches working; on an HTTPS
  // deployment every request is already secure by construction.
].join('; ');

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns,
  },
  experimental: {
    optimizePackageImports: ['lucide-react', 'framer-motion'],
  },
  async redirects() {
    return [
      { source: '/insights', destination: '/blog', permanent: true },
      { source: '/insights/:slug', destination: '/blog/:slug', permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: contentSecurityPolicy },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          ...(process.env.NODE_ENV === 'production'
            ? [{ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' }]
            : []),
        ],
      },
      {
        source: '/admin/:path*',
        headers: [
          { key: 'Cache-Control', value: 'no-store, max-age=0' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
      {
        source: '/auth/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
      {
        source: '/api/:path*',
        headers: [{ key: 'Cache-Control', value: 'no-store, max-age=0' }],
      },
    ];
  },
};

export default nextConfig;
