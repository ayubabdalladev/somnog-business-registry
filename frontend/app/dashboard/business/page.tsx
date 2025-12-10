"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Building2,
  Edit,
  Save,
  X,
  RefreshCw,
  AlertCircle,
  ArrowLeft,
  FileText,
  MapPin,
  Phone,
  Mail,
  Globe,
  Users,
  Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { EmptyState } from "@/components/dashboard/EmptyState";
import {
  getUserBusiness,
  updateUserBusiness,
  type Business,
  type UpdateBusinessDto,
} from "@/lib/business-owner-api";
import { toast } from "sonner";
import { format } from "date-fns";

export default function BusinessProfilePage() {
  const router = useRouter();
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<UpdateBusinessDto>({});

  const fetchBusiness = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getUserBusiness();
      setBusiness(data);
      // Only set editable fields in formData
      setFormData({
        address: data.address,
        phoneNumber: data.phoneNumber,
        website: data.website || "",
        numberOfEmployees: data.numberOfEmployees || undefined,
        description: data.description,
      });
    } catch (err: any) {
      // If 401 or 404, user has no business yet
      if (
        err.response?.status === 404 ||
        err.response?.status === 401 ||
        err.message?.includes("404") ||
        err.message?.includes("401") ||
        err.message?.includes("not found")
      ) {
        setBusiness(null);
      } else {
        setError(err.response?.data?.message || err.message || "Failed to load business");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBusiness();
  }, []);

  const handleSave = async () => {
    if (!business) return;

    try {
      setSaving(true);
      const response = await updateUserBusiness(business.id, formData);
      setBusiness(response.data);
      setEditing(false);
      toast.success("Business updated successfully");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update business");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (business) {
      setFormData({
        address: business.address,
        phoneNumber: business.phoneNumber,
        website: business.website || "",
        numberOfEmployees: business.numberOfEmployees || undefined,
        description: business.description,
      });
    }
    setEditing(false);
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
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">My Business</h1>
          <p className="text-muted-foreground">Manage your business information</p>
        </div>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <Button onClick={fetchBusiness}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Try Again
        </Button>
      </div>
    );
  }

  // Empty State - No Business
  if (!business) {
    return (
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold">My Business</h1>
          <p className="text-muted-foreground">Register your business to get started</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>No Business Registered</CardTitle>
              <CardDescription>
                You haven't registered a business yet. Please contact the administrator to register your business.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
                  className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4"
                >
                  <Building2 className="h-8 w-8 text-gray-400" />
                </motion.div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  No Business Found
                </h3>
                <p className="text-gray-600 mb-6 max-w-md mx-auto">
                  Your business profile hasn't been created yet. Register your business now to submit applications and manage your business registration.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Button onClick={() => router.push("/dashboard/business/register")}>
                    <Building2 className="mr-2 h-4 w-4" />
                    Register Business
                  </Button>
                  <Button variant="outline" onClick={() => router.push("/dashboard")}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Dashboard
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  // Business Exists - Display Mode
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
        className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold">My Business</h1>
          <p className="text-muted-foreground">
            View and manage your business information
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => router.push("/dashboard")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          {!editing && (
            <Button onClick={() => setEditing(true)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Button>
          )}
        </div>
      </motion.div>

      {/* View Mode */}
      {!editing && (
        <>
          {/* Business Profile Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-2xl">{business.businessName}</CardTitle>
                    <CardDescription className="mt-2">
                      {business.description}
                    </CardDescription>
                  </div>
                  <Badge variant="default" className="ml-4">
                    {business.businessType.replace(/_/g, " ")}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Business Details Grid */}
                <div className="grid gap-6 md:grid-cols-2">
                  {/* Industry */}
                  <div className="flex items-start gap-3">
                    <Building2 className="h-5 w-5 text-gray-500 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500">Industry</p>
                      <p className="font-medium">{business.industry}</p>
                    </div>
                  </div>

                  {/* Address */}
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-gray-500 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500">Address</p>
                      <p className="font-medium">
                        {business.address}, {business.city}
                      </p>
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="flex items-start gap-3">
                    <Phone className="h-5 w-5 text-gray-500 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500">Phone Number</p>
                      <p className="font-medium">{business.phoneNumber}</p>
                    </div>
                  </div>

                  {/* Email */}
                  {business.email && (
                    <div className="flex items-start gap-3">
                      <Mail className="h-5 w-5 text-gray-500 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-500">Email</p>
                        <p className="font-medium">{business.email}</p>
                      </div>
                    </div>
                  )}

                  {/* Website */}
                  {business.website && (
                    <div className="flex items-start gap-3">
                      <Globe className="h-5 w-5 text-gray-500 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-500">Website</p>
                        <p className="font-medium">{business.website}</p>
                      </div>
                    </div>
                  )}

                  {/* Employees */}
                  {business.numberOfEmployees && (
                    <div className="flex items-start gap-3">
                      <Users className="h-5 w-5 text-gray-500 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-500">Number of Employees</p>
                        <p className="font-medium">{business.numberOfEmployees}</p>
                      </div>
                    </div>
                  )}
                </div>

                <Separator />

                {/* Timestamps */}
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="flex items-start gap-3">
                    <Calendar className="h-5 w-5 text-gray-500 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500">Created</p>
                      <p className="font-medium">
                        {format(new Date(business.createdAt), "MMM dd, yyyy")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Calendar className="h-5 w-5 text-gray-500 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500">Last Updated</p>
                      <p className="font-medium">
                        {format(new Date(business.updatedAt), "MMM dd, yyyy")}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Action Footer */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Manage your business and applications</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col md:flex-row gap-3">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => router.push("/dashboard/application")}
                  >
                    <FileText className="mr-2 h-4 w-4" />
                    Manage Application
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => setEditing(true)}
                  >
                    <Edit className="mr-2 h-4 w-4" />
                    Update Business
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => router.push("/dashboard")}
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Dashboard
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </>
      )}

      {/* Edit Mode */}
      {editing && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Edit Business Information</CardTitle>
              <CardDescription>
                Update your editable business details (address, phone, website, employees, description)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSave();
                }}
                className="space-y-6"
              >
                {/* Non-editable Info */}
                <div className="p-4 bg-gray-50 rounded-lg space-y-2">
                  <p className="text-sm font-semibold text-gray-700">
                    Read-Only Information
                  </p>
                  <div className="grid gap-2 md:grid-cols-3 text-sm">
                    <div>
                      <span className="text-gray-500">Business Name:</span>{" "}
                      <span className="font-medium">{business.businessName}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Type:</span>{" "}
                      <span className="font-medium">
                        {business.businessType.replace(/_/g, " ")}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">Industry:</span>{" "}
                      <span className="font-medium">{business.industry}</span>
                    </div>
                  </div>
                </div>

                {/* Editable Fields */}
                <div className="space-y-4">
                  {/* Address */}
                  <div>
                    <Label htmlFor="address">
                      Address <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="address"
                      required
                      value={formData.address || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, address: e.target.value })
                      }
                      placeholder="Street address"
                    />
                  </div>

                  {/* Phone Number */}
                  <div>
                    <Label htmlFor="phoneNumber">
                      Phone Number <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="phoneNumber"
                      required
                      value={formData.phoneNumber || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, phoneNumber: e.target.value })
                      }
                      placeholder="+1234567890"
                    />
                  </div>

                  {/* Website */}
                  <div>
                    <Label htmlFor="website">Website (Optional)</Label>
                    <Input
                      id="website"
                      value={formData.website || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, website: e.target.value })
                      }
                      placeholder="https://example.com"
                    />
                  </div>

                  {/* Number of Employees */}
                  <div>
                    <Label htmlFor="numberOfEmployees">
                      Number of Employees (Optional)
                    </Label>
                    <Input
                      id="numberOfEmployees"
                      type="number"
                      min="0"
                      value={formData.numberOfEmployees || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          numberOfEmployees: e.target.value
                            ? parseInt(e.target.value)
                            : undefined,
                        })
                      }
                      placeholder="0"
                    />
                  </div>

                  {/* Description */}
                  <div>
                    <Label htmlFor="description">
                      Description <span className="text-red-500">*</span>
                    </Label>
                    <Textarea
                      id="description"
                      required
                      value={formData.description || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, description: e.target.value })
                      }
                      placeholder="Describe your business"
                      rows={4}
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <Button type="submit" disabled={saving}>
                    <Save className="mr-2 h-4 w-4" />
                    {saving ? "Saving..." : "Save Changes"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCancel}
                    disabled={saving}
                  >
                    <X className="mr-2 h-4 w-4" />
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </motion.div>
  );
}

