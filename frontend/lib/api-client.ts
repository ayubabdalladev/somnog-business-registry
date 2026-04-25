import type { JwtPayload, UserRole } from "./token"
import { isTokenExpired, parseJwt } from "./token"

export type AuthUser = {
  id: string
  fullName: string
  email: string
  phoneNumber?: string | null
  role: UserRole
  createdAt?: string
  updatedAt?: string
}

export type LoginRequest = {
  email: string
  password: string
}

export type RegisterRequest = {
  fullName: string
  email: string
  password: string
  phoneNumber?: string
}

export type VerifyOtpRequest = {
  email: string
  otp: string
}

type LoginResponse = {
  success: boolean
  message?: string
  requiresOTP?: boolean
  requiresVerification?: boolean
  email?: string
  data?: {
    user: AuthUser
    accessToken?: string
    email?: string
  }
}

type RegisterResponse = {
  success: boolean
  message?: string
  requiresVerification?: boolean
  data?: {
    user: AuthUser
  }
}

type VerifyOtpResponse = {
  success: boolean
  message?: string
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api"

const jsonHeaders = (headers?: HeadersInit): HeadersInit => ({
  Accept: "application/json",
  "Content-Type": "application/json",
  ...headers,
})

const parseError = async (response: Response) => {
  try {
    const body = await response.json()
    return body?.message ?? "Request failed"
  } catch {
    return "Request failed"
  }
}

export const apiFetch = async <TResponse>(
  path: string,
  init: RequestInit = {},
): Promise<TResponse> => {
  const headers = { ...jsonHeaders(init.headers) } as Record<string, string>

  // Auto attach token if in browser
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("accessToken") || localStorage.getItem("token")
    if (token) {
      headers["Authorization"] = `Bearer ${token}`
    }
  }

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers,
    })

    if (!response.ok) {
      const message = await parseError(response)
      throw new Error(message)
    }

    return response.json() as Promise<TResponse>
  } catch (error) {
    if (error instanceof TypeError && error.message.includes("fetch")) {
      throw new Error(`Cannot connect to server at ${API_BASE}. Please ensure the backend is running.`)
    }
    throw error
  }
}

export const login = async (payload: LoginRequest): Promise<LoginResponse> => {
  const data = await apiFetch<LoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  })

  return data
}

export const register = async (payload: RegisterRequest): Promise<RegisterResponse> => {
  const data = await apiFetch<RegisterResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  })

  return data
}

export const verifyOtp = async (payload: VerifyOtpRequest): Promise<string> => {
  const data = await apiFetch<VerifyOtpResponse>("/auth/verify-otp", {
    method: "POST",
    body: JSON.stringify(payload),
  })

  if (!data?.success) {
    throw new Error(data?.message ?? "OTP verification failed")
  }

  return data?.message ?? "OTP verified successfully"
}

export const fetchWithAuth = async <TResponse>(
  path: string,
  token: string,
  init: RequestInit = {},
): Promise<TResponse> => {
  const payload: JwtPayload | null = parseJwt(token)
  if (isTokenExpired(payload)) {
    throw new Error("Session expired. Please sign in again.")
  }

  return apiFetch<TResponse>(path, {
    ...init,
    headers: jsonHeaders({
      Authorization: `Bearer ${token}`,
      ...init.headers,
    }),
  })
}
