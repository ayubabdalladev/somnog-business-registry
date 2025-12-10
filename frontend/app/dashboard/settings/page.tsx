"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Moon, Sun, LogOut, Server, User, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { AnimatedCard } from "@/components/dashboard/AnimatedCard";
import { toast } from "sonner";
import { logout } from "@/lib/logout";

export default function SettingsPage() {
  const [darkMode, setDarkMode] = useState(false);
  const [profile, setProfile] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
  });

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
        });
      } catch (e) {
        console.error("Failed to parse user data");
      }
    }

    // Check dark mode preference
    const isDark = localStorage.getItem("darkMode") === "true";
    setDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add("dark");
    }
  }, []);

  const handleThemeToggle = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    localStorage.setItem("darkMode", String(newDarkMode));

    if (newDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }

    toast.success(`Switched to ${newDarkMode ? "dark" : "light"} mode`);
  };

  const handleProfileUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    // Save to localStorage (in real app, would call API)
    localStorage.setItem("user", JSON.stringify(profile));
    toast.success("Profile updated successfully");
  };

  const handleLogout = () => {
    if (!confirm("Are you sure you want to logout?")) return;
    logout();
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
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground">
          Manage your account settings and preferences
        </p>
      </motion.div>

      {/* Profile Settings */}
      <AnimatedCard
        title="Profile Settings"
        description="Update your personal information"
        delay={0.2}
      >
        <form onSubmit={handleProfileUpdate} className="space-y-4">
          <div>
            <Label htmlFor="fullName">Full Name</Label>
            <Input
              id="fullName"
              value={profile.fullName}
              onChange={(e) =>
                setProfile({ ...profile, fullName: e.target.value })
              }
              placeholder="John Doe"
            />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={profile.email}
              onChange={(e) =>
                setProfile({ ...profile, email: e.target.value })
              }
              placeholder="john@example.com"
            />
          </div>
          <div>
            <Label htmlFor="phoneNumber">Phone Number</Label>
            <Input
              id="phoneNumber"
              value={profile.phoneNumber}
              onChange={(e) =>
                setProfile({ ...profile, phoneNumber: e.target.value })
              }
              placeholder="+1234567890"
            />
          </div>
          <Button type="submit" className="w-full md:w-auto">
            <Save className="mr-2 h-4 w-4" />
            Save Changes
          </Button>
        </form>
      </AnimatedCard>

      {/* Appearance Settings */}
      <AnimatedCard
        title="Appearance"
        description="Customize how the dashboard looks"
        delay={0.3}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {darkMode ? (
              <Moon className="h-5 w-5 text-gray-600" />
            ) : (
              <Sun className="h-5 w-5 text-yellow-600" />
            )}
            <div>
              <p className="font-medium">Dark Mode</p>
              <p className="text-sm text-gray-500">
                {darkMode ? "Dark theme enabled" : "Light theme enabled"}
              </p>
            </div>
          </div>
          <Switch checked={darkMode} onCheckedChange={handleThemeToggle} />
        </div>
      </AnimatedCard>

      {/* System Information - Hidden */}
      {/* <AnimatedCard
        title="System Information"
        description="Application and account details"
        delay={0.4}
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-3">
              <Server className="h-5 w-5 text-gray-600" />
              <div>
                <p className="font-medium">API Status</p>
                <p className="text-sm text-gray-500">Connected</p>
              </div>
            </div>
            <span className="inline-flex items-center rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800">
              Online
            </span>
          </div>
          <Separator />
          <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-3">
              <User className="h-5 w-5 text-gray-600" />
              <div>
                <p className="font-medium">Account Type</p>
                <p className="text-sm text-gray-500">Business Owner</p>
              </div>
            </div>
            <span className="inline-flex items-center rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800">
              Active
            </span>
          </div>
          <Separator />
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="font-medium">Version</p>
              <p className="text-sm text-gray-500">1.0.0</p>
            </div>
          </div>
        </div>
      </AnimatedCard> */}

      {/* Danger Zone */}
      <AnimatedCard
        title="Danger Zone"
        description="Irreversible actions"
        delay={0.5}
      >
        <div className="space-y-4">
          <div className="rounded-lg border-2 border-red-200 bg-red-50 p-4">
            <h3 className="font-semibold text-red-900 mb-2">Logout</h3>
            <p className="text-sm text-red-700 mb-4">
              You will be logged out and redirected to the login page.
            </p>
            <Button
              variant="destructive"
              onClick={handleLogout}
              className="w-full md:w-auto"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </AnimatedCard>
    </motion.div>
  );
}





