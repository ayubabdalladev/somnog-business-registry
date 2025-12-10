"use client";

import { useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ApplicationRow } from "@/components/admin/application-row";
import {
  getAllApplications,
  reviewApplication,
  type Application,
} from "@/lib/admin-api";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

export default function AdminApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const { toast } = useToast();

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const response = await getAllApplications();
      setApplications(response.data || []);
    } catch (error) {
      setApplications([]); // Set empty array on error
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to load applications",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleApprove = async (id: string) => {
    if (!confirm("Are you sure you want to approve this application?")) return;

    try {
      setActionLoading(true);
      await reviewApplication(id, { status: "APPROVED" });
      toast({
        title: "Success",
        description: "Application approved successfully",
      });
      // Update local state immediately
      setApplications((prev) =>
        prev.map((app) =>
          app.id === id ? { ...app, status: "APPROVED" as const, reviewedAt: new Date().toISOString() } : app
        )
      );
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to approve application",
        variant: "destructive",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectClick = (id: string) => {
    setRejectingId(id);
    setRejectionReason("");
  };

  const handleRejectSubmit = async () => {
    if (!rejectingId || !rejectionReason.trim()) {
      toast({
        title: "Error",
        description: "Please provide a rejection reason",
        variant: "destructive",
      });
      return;
    }

    try {
      setActionLoading(true);
      await reviewApplication(rejectingId, {
        status: "REJECTED",
        rejectionReason,
      });
      toast({
        title: "Success",
        description: "Application rejected",
      });
      // Update local state immediately
      setApplications((prev) =>
        prev.map((app) =>
          app.id === rejectingId
            ? { ...app, status: "REJECTED" as const, rejectionReason, reviewedAt: new Date().toISOString() }
            : app
        )
      );
      setRejectingId(null);
      setRejectionReason("");
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to reject application",
        variant: "destructive",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const pendingApps = (applications || []).filter((app) => app.status === "PENDING");
  const approvedApps = (applications || []).filter((app) => app.status === "APPROVED");
  const rejectedApps = (applications || []).filter((app) => app.status === "REJECTED");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Applications</h1>
        <p className="text-muted-foreground">Review and manage business registration applications</p>
      </div>

      <Tabs defaultValue="pending" className="space-y-4">
        <TabsList>
          <TabsTrigger value="pending">
            Pending <span className="ml-2 rounded-full bg-yellow-100 px-2 py-0.5 text-xs">{pendingApps.length}</span>
          </TabsTrigger>
          <TabsTrigger value="approved">
            Approved <span className="ml-2 rounded-full bg-green-100 px-2 py-0.5 text-xs">{approvedApps.length}</span>
          </TabsTrigger>
          <TabsTrigger value="rejected">
            Rejected <span className="ml-2 rounded-full bg-red-100 px-2 py-0.5 text-xs">{rejectedApps.length}</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending">
          <Card>
            <CardHeader>
              <CardTitle>Pending Applications</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-32" />
                  ))}
                </div>
              ) : pendingApps.length === 0 ? (
                <div className="rounded-lg border border-dashed p-8 text-center">
                  <p className="text-muted-foreground">No pending applications</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingApps.map((app) => (
                    <ApplicationRow
                      key={app.id}
                      application={app}
                      onApprove={handleApprove}
                      onReject={handleRejectClick}
                      loading={actionLoading}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="approved">
          <Card>
            <CardHeader>
              <CardTitle>Approved Applications</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-32" />
                  ))}
                </div>
              ) : approvedApps.length === 0 ? (
                <div className="rounded-lg border border-dashed p-8 text-center">
                  <p className="text-muted-foreground">No approved applications</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {approvedApps.map((app) => (
                    <ApplicationRow
                      key={app.id}
                      application={app}
                      onApprove={() => {}}
                      onReject={() => {}}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rejected">
          <Card>
            <CardHeader>
              <CardTitle>Rejected Applications</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-32" />
                  ))}
                </div>
              ) : rejectedApps.length === 0 ? (
                <div className="rounded-lg border border-dashed p-8 text-center">
                  <p className="text-muted-foreground">No rejected applications</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {rejectedApps.map((app) => (
                    <ApplicationRow
                      key={app.id}
                      application={app}
                      onApprove={() => {}}
                      onReject={() => {}}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Sheet open={!!rejectingId} onOpenChange={() => setRejectingId(null)}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Reject Application</SheetTitle>
          </SheetHeader>
          <div className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reason">Rejection Reason</Label>
              <Textarea
                id="reason"
                placeholder="Provide a detailed reason for rejection..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                rows={6}
              />
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleRejectSubmit}
                variant="destructive"
                disabled={actionLoading || !rejectionReason.trim()}
              >
                {actionLoading ? "Rejecting..." : "Confirm Rejection"}
              </Button>
              <Button variant="outline" onClick={() => setRejectingId(null)}>
                Cancel
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
