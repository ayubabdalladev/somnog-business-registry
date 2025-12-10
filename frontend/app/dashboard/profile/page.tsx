"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  User,
  Mail,
  Phone,
  Calendar,
  Camera,
  Save,
  Upload,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AnimatedCard } from "@/components/dashboard/AnimatedCard";
import { toast } from "sonner";
import { format } from "date-fns";

export default function ProfilePage() {
  const [profile, setProfile] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    createdAt: new Date().toISOString(),
  });
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Load profile from localStorage
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        setProfile({
          fullName: user.fullName || "",
          email: user.email || "",
          phoneNumber: user.phoneNumber || "",
          createdAt: user.createdAt || new Date().toISOString(),
        });
      } catch (e) {
        console.error("Failed to parse user data");
      }
    }

    // Load profile image from localStorage
    const storedImage = localStorage.getItem("profileImage");
    if (storedImage) {
      setProfileImage(storedImage);
    }
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image size should be less than 5MB");
        return;
      }

      // Validate file type
      if (!file.type.startsWith("image/")) {
        toast.error("Please upload an image file");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const imageData = reader.result as string;
        console.log("Image uploaded, size:", imageData.length);
        setProfileImage(imageData);
        localStorage.setItem("profileImage", imageData);
        
        // Trigger storage event to update sidebar
        window.dispatchEvent(new Event("storage"));
        window.dispatchEvent(new CustomEvent("profileImageUpdated", { detail: imageData }));
        
        toast.success("Profile image updated successfully!");
      };
      reader.onerror = () => {
        console.error("Failed to read file");
        toast.error("Failed to read image file");
      };
      reader.readAsDataURL(file);
    }
    
    // Reset file input
    if (e.target) {
      e.target.value = "";
    }
  };

  const handleRemoveImage = () => {
    setProfileImage(null);
    localStorage.removeItem("profileImage");
    
    // Trigger storage event to update sidebar
    window.dispatchEvent(new Event("storage"));
    window.dispatchEvent(new CustomEvent("profileImageUpdated", { detail: null }));
    
    toast.success("Profile image removed");
  };

  const handleProfileUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    // Save to localStorage (in real app, would call API)
    localStorage.setItem("user", JSON.stringify(profile));
    setIsEditing(false);
    toast.success("Profile updated successfully");
  };

  const getInitials = () => {
    if (!profile.fullName) return "U";
    return profile.fullName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold">My Profile</h1>
        <p className="text-muted-foreground">
          View and manage your personal information
        </p>
      </motion.div>

      {/* Profile Image Section */}
      <AnimatedCard
        title="Profile Picture"
        description="Upload or change your profile picture"
        delay={0.1}
      >
        <div className="flex flex-col md:flex-row items-center gap-6">
          {/* Profile Image Display */}
          <div className="relative group">
            <motion.div
              key={profileImage || "no-image"}
              className="w-32 h-32 rounded-full overflow-hidden border-4 border-gray-200 shadow-lg"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.2 }}
            >
              {profileImage ? (
                <img
                  key={profileImage}
                  src={profileImage}
                  alt="Profile"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    console.error("Failed to load profile image");
                    setProfileImage(null);
                    localStorage.removeItem("profileImage");
                  }}
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center">
                  <span className="text-4xl font-bold text-white">
                    {getInitials()}
                  </span>
                </div>
              )}
            </motion.div>

            {/* Camera Overlay */}
            <motion.button
              className="absolute bottom-0 right-0 w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center shadow-lg border-2 border-white cursor-pointer hover:bg-blue-700 transition-colors"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => fileInputRef.current?.click()}
            >
              <Camera className="w-5 h-5 text-white" />
            </motion.button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>

          {/* Image Actions */}
          <div className="flex-1 space-y-3">
            <div>
              <h3 className="font-semibold text-lg">{profile.fullName || "User"}</h3>
              <p className="text-sm text-gray-500">{profile.email}</p>
            </div>

            <div className="flex gap-2 flex-wrap">
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="mr-2 h-4 w-4" />
                Upload New Photo
              </Button>
              {profileImage && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRemoveImage}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <X className="mr-2 h-4 w-4" />
                  Remove Photo
                </Button>
              )}
            </div>

            <p className="text-xs text-gray-500">
              Recommended: Square image, at least 400x400px. Max size: 5MB
            </p>
          </div>
        </div>
      </AnimatedCard>

      {/* Profile Information */}
      <AnimatedCard
        title="Personal Information"
        description="Your account details and contact information"
        delay={0.2}
      >
        <form onSubmit={handleProfileUpdate} className="space-y-6">
          {/* Full Name */}
          <div className="space-y-2">
            <Label htmlFor="fullName" className="flex items-center gap-2">
              <User className="h-4 w-4 text-gray-500" />
              Full Name
            </Label>
            <Input
              id="fullName"
              value={profile.fullName}
              onChange={(e) =>
                setProfile({ ...profile, fullName: e.target.value })
              }
              placeholder="John Doe"
              disabled={!isEditing}
              className={!isEditing ? "bg-gray-50" : ""}
            />
          </div>

          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email" className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-gray-500" />
              Email Address
            </Label>
            <Input
              id="email"
              type="email"
              value={profile.email}
              onChange={(e) =>
                setProfile({ ...profile, email: e.target.value })
              }
              placeholder="john@example.com"
              disabled={!isEditing}
              className={!isEditing ? "bg-gray-50" : ""}
            />
          </div>

          {/* Phone Number */}
          <div className="space-y-2">
            <Label htmlFor="phoneNumber" className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-gray-500" />
              Phone Number
            </Label>
            <Input
              id="phoneNumber"
              value={profile.phoneNumber}
              onChange={(e) =>
                setProfile({ ...profile, phoneNumber: e.target.value })
              }
              placeholder="+1234567890"
              disabled={!isEditing}
              className={!isEditing ? "bg-gray-50" : ""}
            />
          </div>

          {/* Account Created */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gray-500" />
              Member Since
            </Label>
            <Input
              value={
                profile.createdAt
                  ? format(new Date(profile.createdAt), "MMMM dd, yyyy")
                  : "N/A"
              }
              disabled
              className="bg-gray-50"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            {!isEditing ? (
              <Button
                type="button"
                onClick={() => setIsEditing(true)}
                className="w-full md:w-auto"
              >
                Edit Profile
              </Button>
            ) : (
              <>
                <Button type="submit" className="w-full md:w-auto">
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditing(false)}
                  className="w-full md:w-auto"
                >
                  Cancel
                </Button>
              </>
            )}
          </div>
        </form>
      </AnimatedCard>

      {/* Account Statistics */}
      <AnimatedCard
        title="Account Statistics"
        description="Your activity overview"
        delay={0.3}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
            <p className="text-sm text-blue-600 font-medium">Account Type</p>
            <p className="text-2xl font-bold text-blue-900">Business Owner</p>
          </div>
          <div className="p-4 bg-green-50 rounded-lg border border-green-100">
            <p className="text-sm text-green-600 font-medium">Status</p>
            <p className="text-2xl font-bold text-green-900">Active</p>
          </div>
          <div className="p-4 bg-purple-50 rounded-lg border border-purple-100">
            <p className="text-sm text-purple-600 font-medium">Verified</p>
            <p className="text-2xl font-bold text-purple-900">Yes</p>
          </div>
        </div>
      </AnimatedCard>
    </motion.div>
  );
}

