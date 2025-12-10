/**
 * Business Owner API Client
 * All business owner endpoints with proper auth headers using Axios
 */

import axiosInstance from './axios-instance';

// ==================== TYPES ====================

export type ApplicationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type BusinessType = 'SOLE_PROPRIETORSHIP' | 'PARTNERSHIP' | 'LIMITED_LIABILITY' | 'CORPORATION';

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
  businessId?: string;
  business?: Business;
  user?: {
    id: string;
    fullName: string;
    email: string;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface ApplicationResponse {
  hasApplication: boolean;
  application: Application | null;
  error?: string;
}

export interface DashboardOverview {
  business: Business | null;
  application: Application | null;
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

export interface UpdateBusinessDto {
  businessName?: string;
  industry?: string;
  description?: string;
  address?: string;
  city?: string;
  phoneNumber?: string;
  email?: string;
  website?: string;
  numberOfEmployees?: number;
}

// ==================== API FUNCTIONS ====================

/**
 * Get dashboard overview (business + application)
 */
export const getDashboardOverview = async () => {
  const [businessResult, applicationResult] = await Promise.all([
    getUserBusiness().catch(() => null),
    getUserApplication().catch(() => ({ hasApplication: false, application: null })),
  ]);

  return {
    success: true,
    data: { 
      business: businessResult, 
      application: applicationResult?.hasApplication ? applicationResult.application : null 
    },
  };
};

/**
 * Get user's business
 * GET /business/user
 */
export const getUserBusiness = async (): Promise<Business> => {
  const response = await axiosInstance.get<Business>('/business/user');
  return response.data;
};

/**
 * Create user's business
 * POST /business/user
 */
export const createUserBusiness = async (data: CreateBusinessDto) => {
  const response = await axiosInstance.post<{ success: boolean; data: Business; message?: string }>('/business/user', data);
  return response.data;
};

/**
 * Update user's business
 * PATCH /business/:id
 */
export const updateUserBusiness = async (id: string, data: UpdateBusinessDto) => {
  const response = await axiosInstance.patch<{ success: boolean; data: Business; message?: string }>(`/business/${id}`, data);
  return response.data;
};

/**
 * Get user's application
 * GET /application/user
 */
export const getUserApplication = async (): Promise<ApplicationResponse> => {
  const response = await axiosInstance.get<ApplicationResponse>('/application/user');
  return response.data;
};

/**
 * Create a new application
 * POST /application/user
 */
export const createUserApplication = async () => {
  const response = await axiosInstance.post<{ success: boolean; data: Application; message?: string }>('/application/user');
  return response.data;
};

