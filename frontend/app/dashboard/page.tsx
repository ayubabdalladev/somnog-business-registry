"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Building2,
  Calendar,
  FileText,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { StatCard } from "@/components/dashboard/StatCard";
import { AnimatedCard } from "@/components/dashboard/AnimatedCard";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { ApplicationStatusTimeline } from "@/components/dashboard/ApplicationStatusTimeline";
import { getDashboardOverview, type Application, type Business } from "@/lib/business-owner-api";
import { format } from "date-fns";
import Link from "next/link";

export default function DashboardPage() {
  const [business, setBusiness] = useState<Business | null>(null);
  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getDashboardOverview();
      setBusiness(response.data.business);
      setApplication(response.data.application);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-8 w-64 mb-2" />
            <Skeleton className="h-4 w-96" />
          </div>
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-96" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Welcome to your business portal</p>
        </div>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <Button onClick={fetchData}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back! Here's an overview of your business.
          </p>
        </div>
        <Button onClick={fetchData} variant="outline" size="sm">
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          title="Business Status"
          value={business ? "Active" : "Not Set"}
          description={business ? business.businessName : "No business registered"}
          icon={Building2}
          iconColor="text-blue-600"
          delay={0.1}
        />
        <StatCard
          title="Application Status"
          value={application ? application.status : "No Application"}
          description={
            application
              ? `Submitted ${format(new Date(application.submittedAt), "MMM dd, yyyy")}`
              : "Create an application to get started"
          }
          icon={FileText}
          iconColor={
            application?.status === "APPROVED"
              ? "text-green-600"
              : application?.status === "REJECTED"
              ? "text-red-600"
              : "text-yellow-600"
          }
          delay={0.2}
        />
        <StatCard
          title="Last Updated"
          value={
            business
              ? format(new Date(business.updatedAt), "MMM dd, yyyy")
              : "N/A"
          }
          description="Business information"
          icon={Calendar}
          iconColor="text-purple-600"
          delay={0.3}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Application Status Card */}
        <AnimatedCard
          title="Your Application Status"
          description={
            application
              ? "Track your application progress"
              : "No application submitted yet"
          }
          delay={0.4}
        >
          {application ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Application Number</p>
                  <p className="font-mono font-semibold">
                    {application.applicationNumber || "N/A"}
                  </p>
                </div>
                <StatusBadge status={application.status} />
              </div>

              <ApplicationStatusTimeline application={application} />
            </div>
          ) : (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">
                You haven't submitted an application yet.
              </p>
              <Link href="/dashboard/application">
                <Button>Create Application</Button>
              </Link>
            </div>
          )}
        </AnimatedCard>

        {/* Business Overview Card */}
        <AnimatedCard
          title="Business Overview"
          description={
            business ? "Your registered business information" : "No business registered"
          }
          delay={0.5}
        >
          {business ? (
            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-bold mb-2">{business.businessName}</h3>
                <p className="text-sm text-gray-600">{business.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div>
                  <p className="text-xs text-gray-500">Industry</p>
                  <p className="font-medium">{business.industry}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Business Type</p>
                  <p className="font-medium">
                    {business.businessType.replace(/_/g, " ")}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Location</p>
                  <p className="font-medium">{business.city}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Phone</p>
                  <p className="font-medium">{business.phoneNumber}</p>
                </div>
              </div>

              <Link href="/dashboard/business">
                <Button variant="outline" className="w-full mt-4">
                  View Full Details
                </Button>
              </Link>
            </div>
          ) : (
            <div className="text-center py-8">
              <Building2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">
                You haven't registered a business yet.
              </p>
              <Link href="/dashboard/business">
                <Button>Register Business</Button>
              </Link>
            </div>
          )}
        </AnimatedCard>
      </div>

      {/* Important Actions Card */}
      <AnimatedCard
        title="Important Actions"
        description="Quick actions for your business"
        delay={0.6}
      >
        <div className="grid gap-4 md:grid-cols-3">
          <Link href="/dashboard/business">
            <Button variant="outline" className="w-full h-auto py-4 flex flex-col gap-2">
              <Building2 className="h-6 w-6" />
              <span>Manage Business</span>
            </Button>
          </Link>
          <Link href="/dashboard/application">
            <Button variant="outline" className="w-full h-auto py-4 flex flex-col gap-2">
              <FileText className="h-6 w-6" />
              <span>View Application</span>
            </Button>
          </Link>
          <Link href="/dashboard/settings">
            <Button variant="outline" className="w-full h-auto py-4 flex flex-col gap-2">
              <CheckCircle2 className="h-6 w-6" />
              <span>Settings</span>
            </Button>
          </Link>
        </div>
      </AnimatedCard>
    </motion.div>
  );
}

