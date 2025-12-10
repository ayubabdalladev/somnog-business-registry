"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BusinessForm } from "@/components/dashboard/BusinessForm";
import { createUserBusiness, type CreateBusinessDto } from "@/lib/business-owner-api";
import { toast } from "sonner";

export default function RegisterBusinessPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const handleCreate = async (data: CreateBusinessDto) => {
    try {
      setSaving(true);
      const response = await createUserBusiness(data);
      toast.success("Business registered successfully!");
      // Redirect to business page
      router.push("/dashboard/business");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to register business");
      throw err;
    } finally {
      setSaving(false);
    }
  };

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
          <h1 className="text-3xl font-bold">Register Your Business</h1>
          <p className="text-muted-foreground">
            Fill in your business information to get started
          </p>
        </div>
        <Button variant="outline" onClick={() => router.push("/dashboard/business")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
      </motion.div>

      {/* Registration Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-blue-100">
                <Building2 className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <CardTitle>Business Information</CardTitle>
                <CardDescription>
                  Provide accurate details about your business
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <BusinessForm
              onSubmit={handleCreate}
              onCancel={() => router.push("/dashboard/business")}
              submitLabel="Register Business"
              isSubmitting={saving}
            />
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}





