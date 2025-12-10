"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  FileText,
  RefreshCw,
  AlertCircle,
  Download,
  Calendar,
  Hash,
  Building2,
  CheckCircle2,
  XCircle,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { ApplicationStatusTimeline } from "@/components/dashboard/ApplicationStatusTimeline";
import {
  getUserApplication,
  createUserApplication,
  type Application,
} from "@/lib/business-owner-api";
import { downloadLicensePdf } from "@/lib/license-pdf";
import { format } from "date-fns";
import { toast } from "sonner";

export default function ApplicationPage() {
  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const handleDownloadLicense = () => {
    if (!application?.licenseNumber) {
      toast.error("License is not available yet");
      return;
    }

    downloadLicensePdf({
      licenseNumber: application.licenseNumber,
      licenseIssuedAt: application.licenseIssuedAt,
      applicationNumber: application.applicationNumber,
      businessName: application.business?.businessName,
      industry: application.business?.industry,
      city: application.business?.city,
      applicantName: application.user?.fullName,
      applicantEmail: application.user?.email,
      status: application.status,
    });
  };

  const fetchApplication = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch application from GET /application/user
      const response = await getUserApplication();
      
      // Handle new response format: { hasApplication: boolean, application: Application | null }
      if (response.hasApplication && response.application) {
        setApplication(response.application);
      } else {
        setApplication(null);
      }
      
      // Check for backend error
      if (response.error) {
        setError(response.error);
      }
    } catch (err: any) {
      // Handle network or unexpected errors
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Failed to load application";
      setError(errorMessage);
      console.error("Application fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplication();
  }, []);

  const handleCreateApplication = async () => {
    try {
      setCreating(true);
      const response = await createUserApplication();
      
      // Handle both response formats
      const newApplication = response.data || response;
      setApplication(newApplication);
      
      toast.success("Application created successfully!");
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Failed to create application";
      toast.error(errorMessage);
      console.error("Create application error:", err);
    } finally {
      setCreating(false);
    }
  };

  // Loading State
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
        <Skeleton className="h-96" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold">My Application</h1>
          <p className="text-muted-foreground">
            Track your business registration application
          </p>
        </motion.div>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <Button onClick={fetchApplication}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Try Again
        </Button>
      </div>
    );
  }

  // Empty State - No Application
  if (!application) {
    return (
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold">My Application</h1>
          <p className="text-muted-foreground">
            Submit your application to get started
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>No Application Submitted</CardTitle>
              <CardDescription>
                You haven't submitted an application yet
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
                  className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 mb-4"
                >
                  <FileText className="h-8 w-8 text-blue-600" />
                </motion.div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Create Your Application
                </h3>
                <p className="text-gray-600 mb-6 max-w-md mx-auto">
                  Submit an application to register your business officially and get
                  your business license.
                </p>
                <Button
                  onClick={handleCreateApplication}
                  disabled={creating}
                  size="lg"
                >
                  {creating ? "Creating..." : "Create Application"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  // Application Exists - Display with proper status handling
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
          <h1 className="text-3xl font-bold">My Application</h1>
          <p className="text-muted-foreground">
            Track your business registration application
          </p>
        </div>
        <Button onClick={fetchApplication} variant="outline" size="sm">
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </motion.div>

      {/* Application Overview Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle>Application Overview</CardTitle>
                <CardDescription>
                  Current status and details of your application
                </CardDescription>
              </div>
              <StatusBadge status={application.status} />
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Application Number */}
            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
              <Hash className="h-5 w-5 text-gray-500" />
              <div>
                <p className="text-sm text-gray-500">Application Number</p>
                <p className="text-lg font-mono font-semibold">
                  {application.applicationNumber || "N/A"}
                </p>
              </div>
            </div>

            <Separator />

            {/* Dates */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-gray-500 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Submitted Date</p>
                  <p className="font-medium">
                    {application.submittedAt
                      ? format(new Date(application.submittedAt), "MMM dd, yyyy 'at' hh:mm a")
                      : "N/A"}
                  </p>
                </div>
              </div>
              {application.reviewedAt && (
                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-gray-500 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-500">Reviewed Date</p>
                    <p className="font-medium">
                      {format(new Date(application.reviewedAt), "MMM dd, yyyy 'at' hh:mm a")}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* STATUS-SPECIFIC UI */}

            {/* PENDING Status */}
            {application.status === "PENDING" && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
                className="mt-6 p-6 bg-yellow-50 border-2 border-yellow-200 rounded-lg"
              >
                <div className="flex items-start gap-4">
                  <Clock className="h-6 w-6 text-yellow-600 mt-1" />
                  <div>
                    <h3 className="text-lg font-bold text-yellow-900 mb-2">
                      Application Under Review
                    </h3>
                    <p className="text-yellow-700">
                      Your application is currently being reviewed by our team. You will
                      be notified once a decision has been made.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* APPROVED Status */}
            {application.status === "APPROVED" && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
                className="mt-6 p-6 bg-green-50 border-2 border-green-200 rounded-lg"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-6 w-6 text-green-600" />
                    <h3 className="text-lg font-bold text-green-900">
                      🎉 Application Approved!
                    </h3>
                  </div>
                  {application.licenseNumber && (
                    <Button
                      type="button"
                      onClick={handleDownloadLicense}
                      variant="secondary"
                      size="sm"
                      className="gap-2 border-green-200 bg-green-100 text-green-900 hover:bg-green-200"
                    >
                      <Download className="h-4 w-4" />
                      Download License (PDF)
                    </Button>
                  )}
                </div>
                <div className="grid gap-4 md:grid-cols-2 mt-4">
                  {application.licenseNumber && (
                    <div>
                      <p className="text-sm text-green-700 mb-1">License Number</p>
                      <p className="text-xl font-mono font-bold text-green-900">
                        {application.licenseNumber}
                      </p>
                    </div>
                  )}
                  {application.licenseIssuedAt && (
                    <div>
                      <p className="text-sm text-green-700 mb-1">Issue Date</p>
                      <p className="font-semibold text-green-900">
                        {format(new Date(application.licenseIssuedAt), "MMM dd, yyyy")}
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* REJECTED Status */}
            {application.status === "REJECTED" && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
                className="mt-6 p-6 bg-red-50 border-2 border-red-200 rounded-lg"
              >
                <div className="flex items-start gap-4">
                  <XCircle className="h-6 w-6 text-red-600 mt-1" />
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-red-900 mb-2">
                      Application Rejected
                    </h3>
                    {application.rejectionReason && (
                      <div className="mt-3">
                        <p className="text-sm text-red-700 font-medium mb-1">
                          Reason for Rejection:
                        </p>
                        <p className="text-red-800">{application.rejectionReason}</p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Timeline Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>Application Timeline</CardTitle>
            <CardDescription>Track the progress of your application</CardDescription>
          </CardHeader>
          <CardContent>
            <ApplicationStatusTimeline application={application} />
          </CardContent>
        </Card>
      </motion.div>

      {/* Business Information Card */}
      {application.business && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Associated Business</CardTitle>
              <CardDescription>
                Business linked to this application
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Building2 className="h-5 w-5 text-gray-500 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-500">Business Name</p>
                    <p className="text-lg font-semibold">
                      {application.business.businessName || "N/A"}
                    </p>
                  </div>
                </div>
                <Separator />
                <div className="grid gap-4 md:grid-cols-3">
                  <div>
                    <p className="text-sm text-gray-500">Industry</p>
                    <p className="font-medium">
                      {application.business.industry || "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Type</p>
                    <p className="font-medium">
                      {application.business.businessType
                        ? application.business.businessType.replace(/_/g, " ")
                        : "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Location</p>
                    <p className="font-medium">
                      {application.business.city || "N/A"}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </motion.div>
  );
}

