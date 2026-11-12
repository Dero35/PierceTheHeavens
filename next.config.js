// 'unsafe-eval' is only needed by the development server (fast refresh), never in production.
const isDev = process.env.NODE_ENV !== 'production';

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Dev only: open the dev server from a phone on the same Wi-Fi (http://<PC IP>:3000)
  allowedDevOrigins: ['192.168.*.*', '10.*.*.*'],
  trailingSlash: true,
  images: {
    unoptimized: true
  },
  async redirects() {
    return [
      // The app used to live at /dashboard (old bookmarks, installed PWAs)
      { source: '/dashboard/:path*', destination: '/calendar/', permanent: false }
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
              "style-src 'self' 'unsafe-inline'",
              "font-src 'self'",
              "img-src 'self' data: blob:",
              "connect-src 'self' https://*.supabase.co wss://*.supabase.co",
              "frame-ancestors 'none'",
              "base-uri 'self'",
              "form-action 'self'"
            ].join('; ')
          },
          {
            // The app needs none of these; wake lock (screen stays on during a workout) stays allowed
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()'
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin'
          }
        ]
      }
    ];
  }
};

module.exports = nextConfig;
