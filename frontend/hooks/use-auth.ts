"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export type UserRole = 'ADMIN' | 'BUSINESS_OWNER';

interface AuthState {
  token: string | null;
  role: UserRole | null;
  userId: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export function useAuth(requiredRole?: UserRole) {
  const router = useRouter();
  const [authState, setAuthState] = useState<AuthState>({
    token: null,
    role: null,
    userId: null,
    isAuthenticated: false,
    isLoading: true,
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const token = localStorage.getItem('accessToken') || localStorage.getItem('token');
    const role = (localStorage.getItem('userRole') || localStorage.getItem('role')) as UserRole | null;
    const userId = localStorage.getItem('userId');

    const isAuthenticated = !!token && !!role;

    setAuthState({
      token,
      role,
      userId,
      isAuthenticated,
      isLoading: false,
    });

    // If required role is specified and doesn't match, redirect
    if (requiredRole && role !== requiredRole) {
      router.replace('/auth/login');
    }

    // If no token, redirect to login
    if (!token) {
      router.replace('/auth/login');
    }
  }, [requiredRole, router]);

  return authState;
}

