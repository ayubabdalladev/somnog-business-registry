"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, MapPin, Phone, Mail, Globe, Users } from "lucide-react";
import type { Business } from "@/lib/business-owner-api";

interface BusinessInfoCardProps {
  business: Business;
  delay?: number;
}

export function BusinessInfoCard({ business, delay = 0 }: BusinessInfoCardProps) {
  const infoItems = [
    {
      icon: Building2,
      label: "Business Type",
      value: business.businessType.replace(/_/g, " "),
    },
    {
      icon: Building2,
      label: "Industry",
      value: business.industry,
    },
    {
      icon: MapPin,
      label: "Location",
      value: `${business.address}, ${business.city}`,
    },
    {
      icon: Phone,
      label: "Phone",
      value: business.phoneNumber,
    },
    ...(business.email
      ? [
          {
            icon: Mail,
            label: "Email",
            value: business.email,
          },
        ]
      : []),
    ...(business.website
      ? [
          {
            icon: Globe,
            label: "Website",
            value: business.website,
          },
        ]
      : []),
    ...(business.numberOfEmployees
      ? [
          {
            icon: Users,
            label: "Employees",
            value: business.numberOfEmployees.toString(),
          },
        ]
      : []),
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">{business.businessName}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {business.description && (
              <div className="pb-4 border-b">
                <p className="text-sm text-gray-600">{business.description}</p>
              </div>
            )}

            <div className="grid gap-3">
              {infoItems.map((item, index) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: delay + index * 0.1 }}
                    className="flex items-start gap-3"
                  >
                    <Icon className="h-4 w-4 text-gray-500 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-xs text-gray-500">{item.label}</p>
                      <p className="text-sm font-medium">{item.value}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}





