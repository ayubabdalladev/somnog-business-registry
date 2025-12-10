'use server'

import { cookies } from "next/headers"

import type { JwtPayload, UserRole } from "./token"
import { isTokenExpired, parseJwt } from "./token"

export type CurrentUser = {
  id?: string
  email?: string
  role?: UserRole | string
  token: string
  payload: JwtPayload
}

export const getCurrentUser = async (): Promise<CurrentUser | null> => {
  const cookieStore = await cookies()
  const token = cookieStore.get("accessToken")?.value
  if (!token) return null

  const payload = parseJwt(token)
  if (!payload || isTokenExpired(payload)) {
    return null
  }

  return {
    id: payload.id,
    email: payload.email,
    role: payload.role,
    token,
    payload,
  }
}
