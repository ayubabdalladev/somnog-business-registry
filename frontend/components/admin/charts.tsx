"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DashboardStats } from "@/lib/admin-api";

interface ChartsProps {
  stats: DashboardStats;
}

export function Charts({ stats }: ChartsProps) {
  const applicationData = [
    { label: "Pending", value: stats.pendingApplications, color: "bg-yellow-500" },
    { label: "Approved", value: stats.approvedApplications, color: "bg-green-500" },
    { label: "Rejected", value: stats.rejectedApplications, color: "bg-red-500" },
  ];

  const maxValue = Math.max(...applicationData.map((d) => d.value)) || 1;

  // Demo data for line chart
  const monthlyData = [
    { month: "Jan", businesses: 12 },
    { month: "Feb", businesses: 19 },
    { month: "Mar", businesses: 25 },
    { month: "Apr", businesses: 31 },
    { month: "May", businesses: 38 },
    { month: "Jun", businesses: stats.totalBusinesses },
  ];

  const maxMonthly = Math.max(...monthlyData.map((d) => d.businesses));

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {/* Bar Chart - Applications by Status */}
      <Card>
        <CardHeader>
          <CardTitle>Applications by Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {applicationData.map((item) => (
              <div key={item.label} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{item.label}</span>
                  <span className="text-muted-foreground">{item.value}</span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full ${item.color} transition-all`}
                    style={{ width: `${(item.value / maxValue) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Line Chart - New Businesses Over Time */}
      <Card>
        <CardHeader>
          <CardTitle>New Businesses (Last 6 Months)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex h-[200px] items-end justify-between gap-2">
            {monthlyData.map((item) => (
              <div key={item.month} className="flex flex-1 flex-col items-center gap-2">
                <div className="relative w-full">
                  <div
                    className="w-full rounded-t-md bg-blue-500 transition-all"
                    style={{ height: `${(item.businesses / maxMonthly) * 150}px` }}
                  />
                </div>
                <div className="text-xs text-muted-foreground">{item.month}</div>
                <div className="text-xs font-semibold">{item.businesses}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

