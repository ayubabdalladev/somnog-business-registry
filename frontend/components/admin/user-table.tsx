"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CheckCircle2, XCircle } from "lucide-react";
import type { User } from "@/lib/admin-api";

interface UserTableProps {
  users: User[];
  onActivate: (id: string) => void;
  onDeactivate: (id: string) => void;
  loading?: string | null;
}

export function UserTable({ users, onActivate, onDeactivate, loading }: UserTableProps) {
  const getRoleBadge = (role: string) => {
    return role === "ADMIN" ? (
      <Badge variant="default" className="bg-purple-100 text-purple-800">
        Admin
      </Badge>
    ) : (
      <Badge variant="secondary" className="bg-blue-100 text-blue-800">
        Business Owner
      </Badge>
    );
  };

  if (users.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center">
        <p className="text-muted-foreground">No users found</p>
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Joined</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell className="font-medium">{user.fullName}</TableCell>
              <TableCell>{user.email}</TableCell>
              <TableCell>{user.phoneNumber || "N/A"}</TableCell>
              <TableCell>{getRoleBadge(user.role)}</TableCell>
              <TableCell>
                {new Date(user.createdAt).toLocaleDateString()}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-green-600 hover:text-green-700"
                    onClick={() => onActivate(user.id)}
                    disabled={loading === user.id}
                  >
                    <CheckCircle2 className="mr-1 h-4 w-4" />
                    {loading === user.id ? "..." : "Activate"}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-red-600 hover:text-red-700"
                    onClick={() => onDeactivate(user.id)}
                    disabled={loading === user.id}
                  >
                    <XCircle className="mr-1 h-4 w-4" />
                    {loading === user.id ? "..." : "Deactivate"}
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

