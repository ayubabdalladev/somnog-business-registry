"use client";

import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import type { ApplicationStatus } from "@/lib/business-owner-api";

interface StatusBadgeProps {
  status: ApplicationStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = {
    PENDING: {
      label: "Pending Review",
      variant: "secondary" as const,
      icon: Clock,
      color: "text-yellow-600",
    },
    APPROVED: {
      label: "Approved",
      variant: "default" as const,
      icon: CheckCircle2,
      color: "text-green-600",
    },
    REJECTED: {
      label: "Rejected",
      variant: "destructive" as const,
      icon: XCircle,
      color: "text-red-600",
    },
  };

  const { label, variant, icon: Icon, color } = config[status];

  return (
    <Badge variant={variant} className={className}>
      <Icon className={`mr-1 h-3 w-3 ${color}`} />
      {label}
    </Badge>
  );
}

