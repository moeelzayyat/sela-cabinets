import { createRequire } from 'node:module'
import { describe, expect, it } from 'vitest'

import { serviceAreaPages } from '@/config/service-area-pages'

const require = createRequire(import.meta.url)
const nextConfig = require('../../next.config.js') as {
  redirects: () => Promise<
    Array<{ source: string; destination: string; permanent?: boolean; has?: unknown }>
  >
}

const publishedServiceAreas = new Set([
  '/service-areas/metro-detroit',
  ...serviceAreaPages.map((area) => `/service-areas/${area.slug}`),
])

describe('retired /locations/* redirects', () => {
  it('permanently redirects every /locations URL to a published service-area page', async () => {
    const redirects = (await nextConfig.redirects()).filter((rule) =>
      rule.source.startsWith('/locations')
    )

    expect(redirects.length).toBeGreaterThan(0)
    for (const rule of redirects) {
      expect(rule.permanent, rule.source).toBe(true)
      expect(publishedServiceAreas.has(rule.destination), rule.destination).toBe(true)
    }
  })

  it('maps matching cities to their own page and the rest to the Metro Detroit hub', async () => {
    const redirects = await nextConfig.redirects()
    const find = (source: string) => redirects.find((rule) => rule.source === source)

    expect(find('/locations/royal-oak')?.destination).toBe('/service-areas/royal-oak')
    expect(find('/locations/troy')?.destination).toBe('/service-areas/troy')
    expect(find('/locations')?.destination).toBe('/service-areas/metro-detroit')
    expect(find('/locations/:path*')?.destination).toBe('/service-areas/metro-detroit')

    const specificIndex = redirects.findIndex((r) => r.source === '/locations/troy')
    const catchAllIndex = redirects.findIndex((r) => r.source === '/locations/:path*')
    expect(specificIndex).toBeLessThan(catchAllIndex)
  })
})
