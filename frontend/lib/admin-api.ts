/**
 * Admin API Client
 * All admin endpoints with proper auth headers
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

const getAuthHeaders = (): HeadersInit => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
  return {
    'Content-Type': 'application/json',
    'Authorization': token ? `Bearer ${token}` : '',
  };
};

async function fetchAPI<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      ...getAuthHeaders(),
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || `HTTP ${response.status}`);
  }

  return response.json();
}

// ==================== TYPES ====================

export type UserRole = 'ADMIN' | 'BUSINESS_OWNER';
export type ApplicationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type BusinessType = 'SOLE_PROPRIETORSHIP' | 'PARTNERSHIP' | 'LIMITED_LIABILITY' | 'CORPORATION';

export interface User {
  id: string;
  fullName: string;
  email: string;
  phoneNumber?: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface Business {
  id: string;
  businessName: string;
  businessType: BusinessType;
  industry: string;
  description: string;
  address: string;
  city: string;
  phoneNumber: string;
  email?: string;
  website?: string;
  numberOfEmployees?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Application {
  id: string;
  applicationNumber?: string;
  status: ApplicationStatus;
  submittedAt: string;
  reviewedAt?: string;
  rejectionReason?: string;
  licenseNumber?: string;
  licenseIssuedAt?: string;
  userId: string;
  businessId: string;
  user?: User;
  business?: Business;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalBusinesses: number;
  totalUsers: number;
  pendingApplications: number;
  approvedApplications: number;
  rejectedApplications: number;
}

export interface CreateBusinessDto {
  businessName: string;
  businessType: BusinessType;
  industry: string;
  description: string;
  address: string;
  city: string;
  phoneNumber: string;
  email?: string;
  website?: string;
  numberOfEmployees?: number;
}

export interface ReviewApplicationDto {
  status: 'APPROVED' | 'REJECTED';
  rejectionReason?: string;
}

// ==================== API FUNCTIONS ====================

// Dashboard
export const getDashboardStats = async () => {
  const stats = await fetchAPI<DashboardStats>('/admin/dashboard');
  return { success: true, data: stats };
};

// Businesses
export const getAllBusinesses = async () => {
  return fetchAPI<{ success: boolean; data: Business[] }>('/business');
};

export const createBusiness = async (data: CreateBusinessDto) => {
  return fetchAPI<{ success: boolean; data: Business; message?: string }>('/business', {
    method: 'POST',
    body: JSON.stringify(data),
  });
};

export const updateBusiness = async (id: string, data: Partial<CreateBusinessDto>) => {
  return fetchAPI<{ success: boolean; data: Business; message?: string }>(`/business/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
};

export const deleteBusiness = async (id: string) => {
  return fetchAPI<{ success: boolean; message: string; data?: Business }>(`/business/${id}`, {
    method: 'DELETE',
  });
};

// Applications
export const getAllApplications = async () => {
  const applications = await fetchAPI<Application[]>('/application/admin');
  return { success: true, data: applications };
};

export const reviewApplication = async (id: string, data: ReviewApplicationDto) => {
  const application = await fetchAPI<Application>(`/application/review/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
  return { success: true, data: application };
};

// Users
export const getAllUsers = async () => {
  const users = await fetchAPI<User[]>('/admin/users');
  return { success: true, data: users };
};

export const activateUser = async (id: string) => {
  const user = await fetchAPI<User>(`/admin/users/${id}/activate`, {
    method: 'PATCH',
  });
  return { success: true, data: user };
};

export const deactivateUser = async (id: string) => {
  const user = await fetchAPI<User>(`/admin/users/${id}/deactivate`, {
    method: 'PATCH',
  });
  return { success: true, data: user };
};

