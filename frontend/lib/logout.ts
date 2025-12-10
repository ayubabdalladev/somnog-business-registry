"use client";

import { clearSession } from "./auth-client";

/**
 * Logout utility function
 * Calls backend logout API, clears auth data (localStorage + cookies), and redirects to login
 */

export async function logout(redirectTo = "/auth/login") {
  if (typeof window === "undefined") return;

  const token = localStorage.getItem("token") || localStorage.getItem("accessToken");
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

  // Call backend logout endpoint (best-effort)
  try {
    await fetch(`${apiUrl}/auth/logout`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token ?? ""}`,
        "Content-Type": "application/json",
      },
    });
  } catch (err) {
    console.error("Logout API failed, continuing with logout anyway:", err);
  }

  // Clear all auth artifacts (localStorage, cookies, sessionStorage)
  clearSession();
  localStorage.removeItem("token");
  sessionStorage.clear();

  // Redirect to login page
  window.location.href = redirectTo;
}

