"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CreateBusinessDto, BusinessType } from "@/lib/business-owner-api";

interface BusinessFormProps {
  onSubmit: (data: CreateBusinessDto) => Promise<void>;
  onCancel?: () => void;
  initialData?: Partial<CreateBusinessDto>;
  submitLabel?: string;
  isSubmitting?: boolean;
}

export function BusinessForm({
  onSubmit,
  onCancel,
  initialData,
  submitLabel = "Create Business",
  isSubmitting = false,
}: BusinessFormProps) {
  const [formData, setFormData] = useState<CreateBusinessDto>({
    businessName: initialData?.businessName || "",
    businessType: initialData?.businessType || "SOLE_PROPRIETORSHIP",
    industry: initialData?.industry || "",
    description: initialData?.description || "",
    address: initialData?.address || "",
    city: initialData?.city || "",
    phoneNumber: initialData?.phoneNumber || "",
    email: initialData?.email || "",
    website: initialData?.website || "",
    numberOfEmployees: initialData?.numberOfEmployees || undefined,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(formData);
  };

  const businessTypes: { value: BusinessType; label: string }[] = [
    { value: "SOLE_PROPRIETORSHIP", label: "Sole Proprietorship" },
    { value: "PARTNERSHIP", label: "Partnership" },
    { value: "LIMITED_LIABILITY", label: "Limited Liability" },
    { value: "CORPORATION", label: "Corporation" },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Business Name & Type */}
      <div className="grid gap-4 md:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Label htmlFor="businessName">
            Business Name <span className="text-red-500">*</span>
          </Label>
          <Input
            id="businessName"
            required
            value={formData.businessName}
            onChange={(e) =>
              setFormData({ ...formData, businessName: e.target.value })
            }
            placeholder="Enter business name"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15 }}
        >
          <Label htmlFor="businessType">
            Business Type <span className="text-red-500">*</span>
          </Label>
          <Select
            value={formData.businessType}
            onValueChange={(value: BusinessType) =>
              setFormData({ ...formData, businessType: value })
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              {businessTypes.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </motion.div>
      </div>

      {/* Industry */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Label htmlFor="industry">
          Industry <span className="text-red-500">*</span>
        </Label>
        <Input
          id="industry"
          required
          value={formData.industry}
          onChange={(e) =>
            setFormData({ ...formData, industry: e.target.value })
          }
          placeholder="e.g., Technology, Retail, Healthcare"
        />
      </motion.div>

      {/* Description */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.25 }}
      >
        <Label htmlFor="description">
          Description <span className="text-red-500">*</span>
        </Label>
        <Textarea
          id="description"
          required
          value={formData.description}
          onChange={(e) =>
            setFormData({ ...formData, description: e.target.value })
          }
          placeholder="Describe your business"
          rows={3}
        />
      </motion.div>

      {/* Address & City */}
      <div className="grid gap-4 md:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Label htmlFor="address">
            Address <span className="text-red-500">*</span>
          </Label>
          <Input
            id="address"
            required
            value={formData.address}
            onChange={(e) =>
              setFormData({ ...formData, address: e.target.value })
            }
            placeholder="Street address"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.35 }}
        >
          <Label htmlFor="city">
            City <span className="text-red-500">*</span>
          </Label>
          <Input
            id="city"
            required
            value={formData.city}
            onChange={(e) =>
              setFormData({ ...formData, city: e.target.value })
            }
            placeholder="City name"
          />
        </motion.div>
      </div>

      {/* Phone & Email */}
      <div className="grid gap-4 md:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Label htmlFor="phoneNumber">
            Phone Number <span className="text-red-500">*</span>
          </Label>
          <Input
            id="phoneNumber"
            required
            value={formData.phoneNumber}
            onChange={(e) =>
              setFormData({ ...formData, phoneNumber: e.target.value })
            }
            placeholder="+1234567890"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.45 }}
        >
          <Label htmlFor="email">Email (Optional)</Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
            placeholder="business@example.com"
          />
        </motion.div>
      </div>

      {/* Website & Employees */}
      <div className="grid gap-4 md:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Label htmlFor="website">Website (Optional)</Label>
          <Input
            id="website"
            value={formData.website}
            onChange={(e) =>
              setFormData({ ...formData, website: e.target.value })
            }
            placeholder="https://example.com"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.55 }}
        >
          <Label htmlFor="numberOfEmployees">Number of Employees (Optional)</Label>
          <Input
            id="numberOfEmployees"
            type="number"
            min="0"
            value={formData.numberOfEmployees || ""}
            onChange={(e) =>
              setFormData({
                ...formData,
                numberOfEmployees: e.target.value
                  ? parseInt(e.target.value)
                  : undefined,
              })
            }
            placeholder="0"
          />
        </motion.div>
      </div>

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="flex gap-3 pt-4"
      >
        <Button type="submit" disabled={isSubmitting} className="flex-1 md:flex-initial">
          {isSubmitting ? "Submitting..." : submitLabel}
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        )}
      </motion.div>
    </form>
  );
}





