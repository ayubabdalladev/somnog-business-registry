"use client";

import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle } from "lucide-react";
import type { Application } from "@/lib/admin-api";

interface ApplicationRowProps {
  application: Application;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  loading?: boolean;
}

export function ApplicationRow({ application, onApprove, onReject, loading }: ApplicationRowProps) {
  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: "default" | "secondary" | "destructive"; className: string }> = {
      PENDING: { variant: "secondary", className: "bg-yellow-100 text-yellow-800" },
      APPROVED: { variant: "default", className: "bg-green-100 text-green-800" },
      REJECTED: { variant: "destructive", className: "bg-red-100 text-red-800" },
    };
    const config = variants[status] || variants.PENDING;
    return (
      <Badge variant={config.variant} className={config.className}>
        {status}
      </Badge>
    );
  };

  return (
    <div className="rounded-lg border p-4 space-y-3">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm text-muted-foreground">
              #{application.applicationNumber || "N/A"}
            </span>
            {getStatusBadge(application.status)}
          </div>
          <h3 className="font-semibold text-lg">{application.business?.businessName || "Unknown Business"}</h3>
          <p className="text-sm text-muted-foreground">
            {application.business?.industry} • {application.business?.city}
          </p>
        </div>
        {application.status === "PENDING" && (
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="default"
              className="bg-green-600 hover:bg-green-700"
              onClick={() => onApprove(application.id)}
              disabled={loading}
            >
              <CheckCircle2 className="mr-1 h-4 w-4" />
              Approve
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={() => onReject(application.id)}
              disabled={loading}
            >
              <XCircle className="mr-1 h-4 w-4" />
              Reject
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <span className="text-muted-foreground">Applicant:</span>
          <div className="font-medium">{application.user?.fullName || "Unknown"}</div>
          <div className="text-muted-foreground">{application.user?.email}</div>
        </div>
        <div>
          <span className="text-muted-foreground">Submitted:</span>
          <div className="font-medium">
            {format(new Date(application.submittedAt), "MMM dd, yyyy")}
          </div>
        </div>
      </div>

      {application.status === "APPROVED" && application.licenseNumber && (
        <div className="rounded-md bg-green-50 p-3 text-sm">
          <span className="font-medium text-green-900">License Number:</span>{" "}
          <span className="font-mono text-green-700">{application.licenseNumber}</span>
        </div>
      )}

      {application.status === "REJECTED" && application.rejectionReason && (
        <div className="rounded-md bg-red-50 p-3 text-sm">
          <span className="font-medium text-red-900">Rejection Reason:</span>{" "}
          <span className="text-red-700">{application.rejectionReason}</span>
        </div>
      )}
    </div>
  );
}





