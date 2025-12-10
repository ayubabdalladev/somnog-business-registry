"use client";

import { useState } from "react";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import type { Business } from "@/lib/admin-api";

interface BusinessTableProps {
  businesses: Business[];
  onEdit: (business: Business) => void;
  onDelete: (id: string) => void;
}

export function BusinessTable({ businesses, onEdit, onDelete }: BusinessTableProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this business?")) return;
    setDeletingId(id);
    try {
      await onDelete(id);
    } finally {
      setDeletingId(null);
    }
  };

  const getBusinessTypeBadge = (type: string) => {
    const variants: Record<string, string> = {
      SOLE_PROPRIETORSHIP: "bg-blue-100 text-blue-800",
      PARTNERSHIP: "bg-green-100 text-green-800",
      LIMITED_LIABILITY: "bg-purple-100 text-purple-800",
      CORPORATION: "bg-orange-100 text-orange-800",
    };
    return variants[type] || "bg-gray-100 text-gray-800";
  };

  if (businesses.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center">
        <p className="text-muted-foreground">No businesses found</p>
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Business Name</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Industry</TableHead>
            <TableHead>City</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead>Employees</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {businesses.map((business) => (
            <TableRow key={business.id}>
              <TableCell className="font-medium">{business.businessName}</TableCell>
              <TableCell>
                <Badge variant="secondary" className={getBusinessTypeBadge(business.businessType)}>
                  {business.businessType.replace(/_/g, " ")}
                </Badge>
              </TableCell>
              <TableCell>{business.industry}</TableCell>
              <TableCell>{business.city}</TableCell>
              <TableCell>
                <div className="text-sm">
                  <div>{business.phoneNumber}</div>
                  {business.email && <div className="text-muted-foreground">{business.email}</div>}
                </div>
              </TableCell>
              <TableCell>{business.numberOfEmployees || "N/A"}</TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onEdit(business)}>
                      <Pencil className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => handleDelete(business.id)}
                      disabled={deletingId === business.id}
                      className="text-red-600"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      {deletingId === business.id ? "Deleting..." : "Delete"}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}





