"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils"; 

interface StatCardProps {
  title: string;
  value: string;
  description?: string;
  icon: LucideIcon;
  iconColor?: string;
  delay?: number;
}

export function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconColor = "text-blue-600",
  delay = 0,
}: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={{ y: -6, scale: 1.02 }} 
      transition={{ delay, duration: 0.4, ease: "easeOut", type: "spring", stiffness: 150 }} 
      className="h-full"
    >
      <Card
        className={cn(
          "h-full border-2 border-blue-100/60 bg-white shadow-xl transition-all duration-300",
          "hover:border-blue-300 hover:shadow-blue-200/50 hover:shadow-2xl"
        )}
      >
        <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
          <div className="space-y-1">
            <CardTitle className="text-sm font-semibold uppercase tracking-wider text-blue-800">
              {title}
            </CardTitle>
            <span className="inline-flex items-center gap-2 text-xs text-gray-500">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Realtime Data
            </span>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50">
            <Icon className={cn("h-6 w-6", iconColor)} />
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="text-4xl font-extrabold tracking-tight text-gray-900">
            {value}
          </div>
          {description && (
            <p className="text-sm text-gray-600 leading-normal font-medium">
              {description}
            </p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}