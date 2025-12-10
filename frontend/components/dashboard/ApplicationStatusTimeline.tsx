"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Clock, FileText, XCircle } from "lucide-react";
import type { Application } from "@/lib/business-owner-api";
import { format } from "date-fns";

interface TimelineStep {
  label: string;
  date?: string;
  status: "completed" | "current" | "pending";
  icon: React.ElementType;
}

interface ApplicationStatusTimelineProps {
  application: Application;
}

export function ApplicationStatusTimeline({ application }: ApplicationStatusTimelineProps) {
  const steps: TimelineStep[] = [
    {
      label: "Application Submitted",
      date: application.submittedAt,
      status: "completed",
      icon: FileText,
    },
    {
      label: "Under Review",
      date: application.status === "PENDING" ? undefined : application.reviewedAt,
      status: application.status === "PENDING" ? "current" : "completed",
      icon: Clock,
    },
    {
      label: application.status === "REJECTED" ? "Application Rejected" : "Application Approved",
      date: application.reviewedAt,
      status: application.status === "PENDING" ? "pending" : "completed",
      icon: application.status === "REJECTED" ? XCircle : CheckCircle2,
    },
  ];

  return (
    <div className="space-y-6">
      {steps.map((step, index) => {
        const Icon = step.icon;
        const isLast = index === steps.length - 1;

        return (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.2, duration: 0.5 }}
            className="relative flex items-start gap-4"
          >
            {/* Timeline line */}
            {!isLast && (
              <div
                className={`absolute left-4 top-8 h-full w-0.5 ${
                  step.status === "completed" ? "bg-green-500" : "bg-gray-300"
                }`}
              />
            )}

            {/* Icon */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: index * 0.2 + 0.3, type: "spring" }}
              className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full ${
                step.status === "completed"
                  ? "bg-green-500 text-white"
                  : step.status === "current"
                  ? "bg-blue-500 text-white animate-pulse"
                  : "bg-gray-300 text-gray-600"
              }`}
            >
              <Icon className="h-4 w-4" />
            </motion.div>

            {/* Content */}
            <div className="flex-1 pb-8">
              <h3
                className={`font-semibold ${
                  step.status === "pending" ? "text-gray-500" : "text-gray-900"
                }`}
              >
                {step.label}
              </h3>
              {step.date && (
                <p className="text-sm text-gray-600">
                  {format(new Date(step.date), "MMM dd, yyyy 'at' hh:mm a")}
                </p>
              )}
              {step.status === "current" && (
                <p className="text-sm text-blue-600 mt-1">In progress...</p>
              )}
            </div>
          </motion.div>
        );
      })}

      {/* Rejection reason */}
      {application.status === "REJECTED" && application.rejectionReason && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="mt-4 rounded-lg bg-red-50 border border-red-200 p-4"
        >
          <h4 className="font-semibold text-red-900 mb-2">Rejection Reason:</h4>
          <p className="text-sm text-red-700">{application.rejectionReason}</p>
        </motion.div>
      )}

      {/* License info */}
      {application.status === "APPROVED" && application.licenseNumber && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="mt-4 rounded-lg bg-green-50 border border-green-200 p-4"
        >
          <h4 className="font-semibold text-green-900 mb-2">License Information:</h4>
          <div className="space-y-1 text-sm text-green-700">
            <p>
              <span className="font-medium">License Number:</span> {application.licenseNumber}
            </p>
            {application.licenseIssuedAt && (
              <p>
                <span className="font-medium">Issued Date:</span>{" "}
                {format(new Date(application.licenseIssuedAt), "MMM dd, yyyy")}
              </p>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}





