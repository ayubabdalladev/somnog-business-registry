'use client'

import type { UserRole } from "./token"

const COOKIE_AGE_SECONDS = 7 * 24 * 60 * 60

const setCookie = (name: string, value: string, maxAgeSeconds = COOKIE_AGE_SECONDS) => {
  if (typeof document === "undefined") return
  const secure = window.location.protocol === "https:" ? "; Secure" : ""
  document.cookie = `${name}=${value}; Path=/; SameSite=Lax; Max-Age=${maxAgeSeconds}${secure}`
}

const readCookie = (name: string) => {
  if (typeof document === "undefined") return null
  return document.cookie
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${name}=`))
    ?.split("=")?.[1] ?? null
}

export const persistSession = (token: string, role: UserRole) => {
  if (typeof window === "undefined") return
  setCookie("accessToken", token)
  setCookie("userRole", role)
  localStorage.setItem("accessToken", token)
  localStorage.setItem("userRole", role)
}

export const clearSession = () => {
  if (typeof window === "undefined") return
  setCookie("accessToken", "", 0)
  setCookie("userRole", "", 0)
  localStorage.removeItem("accessToken")
  localStorage.removeItem("userRole")
}

export const getStoredToken = () => {
  if (typeof window === "undefined") return null
  return localStorage.getItem("accessToken") ?? readCookie("accessToken")
}

export const getStoredRole = (): UserRole | null => {
  if (typeof window === "undefined") return null
  return (localStorage.getItem("userRole") ?? readCookie("userRole")) as UserRole | null
}
