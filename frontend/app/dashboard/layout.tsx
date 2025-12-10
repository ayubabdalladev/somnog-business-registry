"use client";

import { BusinessOwnerSidebar } from "@/components/dashboard/BusinessOwnerSidebar";
import { Toaster } from "@/components/ui/sonner";
import { useAuth } from "@/hooks/use-auth";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Use auth hook with required role
  const { isLoading } = useAuth("BUSINESS_OWNER");

  // Show loading state while checking auth
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <BusinessOwnerSidebar />
      <div className="md:pl-64">
        <main className="p-4 md:p-8 pt-20 md:pt-8">{children}</main>
      </div>
      <Toaster />
    </div>
  );
}

