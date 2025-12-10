export type UserRole = "ADMIN" | "BUSINESS_OWNER"

export type JwtPayload = {
  id?: string
  email?: string
  role?: UserRole | string
  exp?: number
  iat?: number
  [key: string]: unknown
}

const decodeBase64 = (value: string) => {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/")
  const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), "=")

  if (typeof atob === "function") {
    return atob(padded)
  }

  return Buffer.from(padded, "base64").toString("binary")
}

export const parseJwt = (token: string): JwtPayload | null => {
  try {
    const parts = token.split(".")
    if (parts.length !== 3) return null
    const payload = decodeBase64(parts[1])
    return JSON.parse(payload)
  } catch (error) {
    return null
  }
}

export const isTokenExpired = (payload?: JwtPayload | null) => {
  if (!payload?.exp) return false
  return payload.exp * 1000 < Date.now()
}
