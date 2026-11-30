import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { BreadcrumbSchema } from '@/components/seo/SchemaMarkup'
import { LocalBusinessJsonLd } from '@/components/seo/json-ld'
import { siteConfig } from '@/config/site'
import { buildBusinessProfileSchema } from '@/config/business-profile'

function parseJsonLd(container: HTMLElement) {
  const script = container.querySelector('script[type="application/ld+json"]')
  if (!script?.textContent) throw new Error('JSON-LD script was not rendered')
  return JSON.parse(script.textContent) as Record<string, unknown>
}

describe('public structured data', () => {
  it('uses configured business details without unverified operating claims', () => {
    const { container } = render(<LocalBusinessJsonLd />)
    const schema = parseJsonLd(container)

    expect(schema.name).toBe(siteConfig.name)
    expect(schema.email).toBe(siteConfig.email)
    expect(schema['@type']).toBe('HomeAndConstructionBusiness')
    expect(schema.telephone).toBe(siteConfig.phoneInternational)
    expect(schema.logo).toBe(`${siteConfig.seo.url}${siteConfig.seo.logo}`)
    expect(schema.image).toBe(`${siteConfig.seo.url}${siteConfig.seo.image}`)
    expect(schema).not.toHaveProperty('openingHoursSpecification')
    expect(schema).not.toHaveProperty('aggregateRating')
    expect(schema).not.toHaveProperty('paymentAccepted')
  })

  it('builds breadcrumb item URLs from the canonical configured origin', () => {
    const { container } = render(
      <BreadcrumbSchema items={[{ name: 'Home', url: '/' }]} />
    )
    const schema = parseJsonLd(container)
    const items = schema.itemListElement as Array<{ item: string }>

    expect(items[0].item).toBe(`${siteConfig.seo.url}/`)
  })
})

describe('business profile placeholders', () => {
  const empty = {
    address: {
      streetAddress: '',
      addressLocality: '',
      addressRegion: 'MI',
      postalCode: '',
      addressCountry: 'US',
    },
    sameAs: [],
    openingHours: [],
  } as const

  it('publishes nothing while the placeholders are empty', () => {
    expect(buildBusinessProfileSchema(empty)).toEqual({})
  })

  it('publishes address, profiles and hours once real values are filled in', () => {
    const fields = buildBusinessProfileSchema({
      address: { ...empty.address, addressLocality: 'Detroit', postalCode: '48201' },
      sameAs: ['https://example.com/profile', 'not-a-url'],
      openingHours: [{ days: ['Monday'], opens: '09:00', closes: '17:00' }],
    })

    expect(fields.address).toEqual({
      '@type': 'PostalAddress',
      addressLocality: 'Detroit',
      addressRegion: 'MI',
      postalCode: '48201',
      addressCountry: 'US',
    })
    expect(fields.sameAs).toEqual(['https://example.com/profile'])
    expect(fields.openingHoursSpecification).toEqual([
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday'], opens: '09:00', closes: '17:00' },
    ])
  })
})
