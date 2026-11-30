// ============================================================================
// LOCAL BUSINESS DETAILS FOR GOOGLE (structured data)
//
// PLACEHOLDERS: every value below is intentionally empty. Nothing here is
// published until it is filled in with the business's REAL, verified details.
// Use exactly what appears on the Google Business Profile so the name,
// address, phone and hours match everywhere (NAP consistency).
//
// Empty values are skipped, so the live structured data does not change
// until a field is filled in.
// ============================================================================

export interface BusinessOpeningHours {
  /** schema.org day names, e.g. ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] */
  days: readonly (
    | 'Monday'
    | 'Tuesday'
    | 'Wednesday'
    | 'Thursday'
    | 'Friday'
    | 'Saturday'
    | 'Sunday'
  )[]
  /** 24-hour time, e.g. '09:00' */
  opens: string
  /** 24-hour time, e.g. '17:00' */
  closes: string
}

export interface BusinessProfile {
  address: {
    /**
     * TODO(Hamada): street address. Leave '' if the address is hidden on the
     * Google Business Profile (service-area business); city + ZIP still help.
     */
    streetAddress: string
    /** TODO(Hamada): city exactly as on the Google Business Profile. */
    addressLocality: string
    addressRegion: string
    /** TODO(Hamada): 5-digit ZIP code. */
    postalCode: string
    addressCountry: string
  }
  /**
   * TODO(Hamada): public profile URLs, e.g. the Google Business Profile
   * (https://www.google.com/maps?cid=...), Facebook, Instagram, Houzz, Yelp.
   */
  sameAs: readonly string[]
  /** TODO(Hamada): confirmed opening hours. Leave [] until confirmed. */
  openingHours: readonly BusinessOpeningHours[]
}

export const businessProfile: BusinessProfile = {
  address: {
    streetAddress: '', // PLACEHOLDER
    addressLocality: '', // PLACEHOLDER
    addressRegion: 'MI',
    postalCode: '', // PLACEHOLDER
    addressCountry: 'US',
  },
  sameAs: [
    // PLACEHOLDER, e.g. 'https://www.facebook.com/<your-page>',
  ],
  openingHours: [
    // PLACEHOLDER, e.g. { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '17:00' },
  ],
}

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/

/** Returns the schema.org fields for the filled-in details only. */
export function buildBusinessProfileSchema(profile: BusinessProfile = businessProfile) {
  const fields: Record<string, unknown> = {}
  const { address } = profile

  // Publish an address only once at least the city and ZIP are real.
  if (address.addressLocality.trim() && address.postalCode.trim()) {
    fields.address = {
      '@type': 'PostalAddress',
      ...(address.streetAddress.trim()
        ? { streetAddress: address.streetAddress.trim() }
        : {}),
      addressLocality: address.addressLocality.trim(),
      addressRegion: address.addressRegion,
      postalCode: address.postalCode.trim(),
      addressCountry: address.addressCountry,
    }
  }

  const sameAs = profile.sameAs
    .map((url) => url.trim())
    .filter((url) => /^https:\/\/\S+$/.test(url))
  if (sameAs.length > 0) {
    fields.sameAs = sameAs
  }

  const hours = profile.openingHours.filter(
    (entry) =>
      entry.days.length > 0 &&
      TIME_PATTERN.test(entry.opens) &&
      TIME_PATTERN.test(entry.closes)
  )
  if (hours.length > 0) {
    fields.openingHoursSpecification = hours.map((entry) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: [...entry.days],
      opens: entry.opens,
      closes: entry.closes,
    }))
  }

  return fields
}
