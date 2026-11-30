// Signing keys for admin and user sessions.
// There is deliberately no hard-coded fallback: if a secret is missing,
// signing and verifying fail instead of silently using a public default.
// Read lazily so `next build` does not need the secrets present.

function requireSecret(value: string | undefined, name: string): Uint8Array {
  if (!value || value.trim().length < 32) {
    throw new Error(`${name} must be set to a random value of at least 32 characters`)
  }
  return new TextEncoder().encode(value)
}

export function getAdminSecretKey(): Uint8Array {
  return requireSecret(process.env.ADMIN_SECRET, 'ADMIN_SECRET')
}

export function getUserSecretKey(): Uint8Array {
  return requireSecret(process.env.USER_AUTH_SECRET || process.env.ADMIN_SECRET, 'USER_AUTH_SECRET')
}
