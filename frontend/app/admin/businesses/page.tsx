"use client";

import { useEffect, useState } from "react";
import { Search, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BusinessTable } from "@/components/admin/business-table";
import { BusinessForm } from "@/components/admin/business-form";
import {
  getAllBusinesses,
  createBusiness,
  updateBusiness,
  deleteBusiness,
  type Business,
  type CreateBusinessDto,
} from "@/lib/admin-api";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

export default function AdminBusinessesPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [filteredBusinesses, setFilteredBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [industryFilter, setIndustryFilter] = useState("all");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingBusiness, setEditingBusiness] = useState<Business | null>(null);
  const { toast } = useToast();

  const fetchBusinesses = async () => {
    try {
      setLoading(true);
      const response = await getAllBusinesses();
      setBusinesses(response.data);
      setFilteredBusinesses(response.data);
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to load businesses",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Check authentication on mount
    const token = localStorage.getItem('accessToken');
    if (!token) {
      toast({
        title: "Authentication Required",
        description: "Please login to access this page",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = '/auth/login';
      }, 1500);
      return;
    }
    
    fetchBusinesses();
  }, []);

  useEffect(() => {
    let filtered = businesses;

    if (searchTerm) {
      filtered = filtered.filter((b) =>
        b.businessName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.industry.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (industryFilter !== "all") {
      filtered = filtered.filter((b) => b.industry === industryFilter);
    }

    setFilteredBusinesses(filtered);
  }, [searchTerm, industryFilter, businesses]);

  const handleCreate = async (data: CreateBusinessDto) => {
    try {
      // Debug: Check if token exists
      const token = localStorage.getItem('accessToken');
      if (!token) {
        toast({
          title: "Authentication Required",
          description: "Please login first. Redirecting to login page...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = '/auth/login';
        }, 2000);
        return;
      }
      
      await createBusiness(data);
      toast({
        title: "Success",
        description: "Business created successfully",
      });
      setShowCreateDialog(false);
      fetchBusinesses();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to create business";
      
      // If unauthorized, redirect to login
      if (errorMessage.includes('401') || errorMessage.toLowerCase().includes('unauthorized')) {
        toast({
          title: "Session Expired",
          description: "Please login again. Redirecting...",
          variant: "destructive",
        });
        setTimeout(() => {
          localStorage.clear();
          window.location.href = '/auth/login';
        }, 2000);
      } else {
        toast({
          title: "Error",
          description: errorMessage,
          variant: "destructive",
        });
      }
    }
  };

  const handleUpdate = async (data: CreateBusinessDto) => {
    if (!editingBusiness) return;
    try {
      await updateBusiness(editingBusiness.id, data);
      toast({
        title: "Success",
        description: "Business updated successfully",
      });
      setEditingBusiness(null);
      fetchBusinesses();
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update business",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteBusiness(id);
      toast({
        title: "Success",
        description: "Business deleted successfully",
      });
      fetchBusinesses();
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete business",
        variant: "destructive",
      });
    }
  };

  const industries = Array.from(new Set(businesses.map((b) => b.industry)));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Businesses</h1>
          <p className="text-muted-foreground">Manage all registered businesses</p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Create Business
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create New Business</CardTitle>
        </CardHeader>
        <CardContent>
          <BusinessForm onSubmit={handleCreate} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All Businesses ({filteredBusinesses.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by name or industry..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={industryFilter} onValueChange={setIndustryFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Filter by industry" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Industries</SelectItem>
                {industries.map((industry) => (
                  <SelectItem key={industry} value={industry}>
                    {industry}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {loading ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-16" />
              ))}
            </div>
          ) : (
            <BusinessTable
              businesses={filteredBusinesses}
              onEdit={setEditingBusiness}
              onDelete={handleDelete}
            />
          )}
        </CardContent>
      </Card>

      <Dialog open={!!editingBusiness} onOpenChange={() => setEditingBusiness(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Business</DialogTitle>
          </DialogHeader>
          {editingBusiness && (
            <BusinessForm
              business={editingBusiness}
              onSubmit={handleUpdate}
              onCancel={() => setEditingBusiness(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
