const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self' https://calendly.com",
  "script-src 'self' 'unsafe-inline' https://assets.calendly.com https://www.googletagmanager.com",
  "style-src 'self' 'unsafe-inline' https://assets.calendly.com",
  "img-src 'self' data: blob: https://www.google-analytics.com",
  "font-src 'self' data:",
  "connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://www.googletagmanager.com",
  "frame-src https://calendly.com https://*.calendly.com",
  'upgrade-insecure-requests',
].join('; ')

const securityHeaders = [
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=31536000',
  },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), geolocation=(), microphone=()',
  },
  { key: 'Content-Security-Policy', value: contentSecurityPolicy },
]

// Old /locations/* city pages were switched off in favour of /service-areas/*.
// Send any link equity they earned to the matching city page, or to the
// Metro Detroit hub when there is no dedicated page for that city yet.
// Every target below must exist in src/config/service-area-pages.ts
// (enforced by tests/unit/locations-redirects.test.ts).
const locationRedirectSlugs = [
  'ann-arbor',
  'canton',
  'dearborn',
  'farmington-hills',
  'livonia',
  'novi',
  'royal-oak',
  'sterling-heights',
  'troy',
  'warren',
]

const locationRedirects = [
  ...locationRedirectSlugs.map((slug) => ({
    source: `/locations/${slug}`,
    destination: `/service-areas/${slug}`,
    permanent: true,
  })),
  {
    source: '/locations',
    destination: '/service-areas/metro-detroit',
    permanent: true,
  },
  {
    source: '/locations/:path*',
    destination: '/service-areas/metro-detroit',
    permanent: true,
  },
]

function isCanonicalProductionOrigin() {
  const configuredUrl = process.env.NEXT_PUBLIC_APP_URL
  if (!configuredUrl) return false

  try {
    return new URL(configuredUrl).origin === 'https://selacabinets.com'
  } catch {
    return false
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: process.env.SELA_TEST_DIST_DIR || '.next',
  output: 'standalone',
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.supabase.co',
      },

    ],
  },
  experimental: {
    // Disable features that might cause memory issues
    optimizeCss: false,
  },
  // Increase build timeout
  staticPageGenerationTimeout: 300,
  // Ensure trailing slashes don't cause issues
  trailingSlash: false,
  // Disable powered by header
  poweredByHeader: false,
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.selacabinets.com' }],
        destination: 'https://selacabinets.com/:path*',
        permanent: true,
      },
      {
        source: '/blog/kitchen-cabinet-costs-detroit',
        destination: '/blog/kitchen-cabinet-planning-detroit',
        permanent: true,
      },
      ...locationRedirects,
    ]
  },
  async headers() {
    const deploymentHeaders = isCanonicalProductionOrigin()
      ? securityHeaders
      : [...securityHeaders, { key: 'X-Robots-Tag', value: 'noindex, nofollow' }]

    return [
      {
        source: '/:path*',
        headers: deploymentHeaders,
      },
      ...(isCanonicalProductionOrigin()
        ? [
            {
              source: '/admin/:path*',
              headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
            },
            {
              source: '/account/:path*',
              headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
            },
          ]
        : []),
    ]
  },
}

module.exports = nextConfig
