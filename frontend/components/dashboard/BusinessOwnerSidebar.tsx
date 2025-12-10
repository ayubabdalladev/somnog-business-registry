"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Building2,
  FileText,
  Settings,
  LogOut,
  Menu,
  ChevronRight,
  User,
  ChevronDown,
  UserCircle,
  Mail,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { logout } from "@/lib/logout";
import { cn } from "@/lib/utils";
import { parseJwt } from "@/lib/token";

// -----------------------------------------------------------------------------
// NAV ITEMS
// -----------------------------------------------------------------------------
const navItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    color: "from-blue-600 to-cyan-600",
  },
  {
    label: "My Business",
    href: "/dashboard/business",
    icon: Building2,
    color: "from-purple-600 to-pink-600",
  },
  {
    label: "My Application",
    href: "/dashboard/application",
    icon: FileText,
    color: "from-orange-600 to-red-600",
  },
  {
    label: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
    color: "from-green-600 to-emerald-600",
  },
];

// -----------------------------------------------------------------------------
// ANIMATIONS (Smooth + Controlled)
// -----------------------------------------------------------------------------
const fadeSlide = {
  hidden: { opacity: 0, x: -10 },
  show: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.25, ease: "easeOut" as const },
  },
};

export function BusinessOwnerSidebar() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [userInfo, setUserInfo] = useState<{
    fullName: string;
    email: string;
  } | null>(null);

  useEffect(() => {
    setMounted(true);
    
    const loadUserData = () => {
      // Get user info from localStorage
      if (typeof window !== "undefined") {
        // Try to get from user object first
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          try {
            const user = JSON.parse(storedUser);
            setUserInfo({
              fullName: user.fullName || "Business Owner",
              email: user.email || "",
            });
          } catch (e) {
            console.error("Failed to parse user data");
          }
        } else {
          // Fallback to individual fields
          const fullName = localStorage.getItem("userFullName") || localStorage.getItem("fullName");
          const email = localStorage.getItem("userEmail") || localStorage.getItem("email");
          
          if (fullName || email) {
            setUserInfo({
              fullName: fullName || "Business Owner",
              email: email || "",
            });
          } else {
            // Last fallback to token
            const token = localStorage.getItem("accessToken") || localStorage.getItem("token");
            if (token) {
              const decoded = parseJwt(token);
              if (decoded?.email) {
                setUserInfo({
                  fullName: "Business Owner",
                  email: decoded.email,
                });
              }
            }
          }
        }

        // Load profile image
        const storedImage = localStorage.getItem("profileImage");
        setProfileImage(storedImage || null);
      }
    };

    loadUserData();

    // Listen for profile image updates
    const handleProfileImageUpdate = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail !== undefined) {
        setProfileImage(customEvent.detail);
      } else {
        // Reload from localStorage
        const storedImage = localStorage.getItem("profileImage");
        setProfileImage(storedImage || null);
      }
    };

    const handleStorageChange = () => {
      loadUserData();
    };

    window.addEventListener("profileImageUpdated", handleProfileImageUpdate);
    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("profileImageUpdated", handleProfileImageUpdate);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  // ----------------------------
  // SIDEBAR CONTENT
  // ----------------------------
  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-white">
      {/* Header */}
      <div className="px-6 py-6 border-b border-gray-200">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="flex items-center gap-3"
        >
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center shadow-lg">
            <Building2 className="h-6 w-6 text-white" />
          </div>
          <h2 className="text-xl font-bold text-slate-800">Business Portal</h2>
        </motion.div>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href;

          return (
            <motion.div
              key={item.href}
              variants={fadeSlide}
              initial="hidden"
              animate="show"
            >
              <Link
                href={item.href}
                onMouseEnter={() => setHovered(item.href)}
                onMouseLeave={() => setHovered(null)}
                className="block"
              >
                <motion.div
                  className={cn(
                    "relative flex items-center gap-4 rounded-xl px-4 py-3 text-sm font-medium transition-all",
                    isActive
                      ? "bg-gray-100 text-slate-900 shadow-sm"
                      : "text-slate-600 hover:bg-gray-50"
                  )}
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.2 }}
                >
                  {/* Active Indicator */}
                  {isActive && (
                    <motion.div
                      className={cn(
                        "absolute right-0 top-0 bottom-0 w-1 rounded-l-lg",
                        `bg-gradient-to-b ${item.color}`
                      )}
                      layoutId="indicator"
                    />
                  )}

                  {/* Icon */}
                  <div
                    className={cn(
                      "w-10 h-10 rounded-lg flex items-center justify-center transition-all",
                      isActive
                        ? `bg-gradient-to-br ${item.color} text-white`
                        : "bg-gray-100 text-slate-600"
                    )}
                  >
                    <item.icon className="h-5 w-5" />
                  </div>

                  <span>{item.label}</span>

                  {(isActive || hovered === item.href) && (
                    <ChevronRight className="h-5 w-5 text-slate-400 ml-auto" />
                  )}
                </motion.div>
              </Link>
            </motion.div>
          );
        })}
      </nav>

      {/* User Profile + Logout */}
      <div className="border-t border-gray-200 p-4 space-y-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <motion.button
              className="w-full flex items-center gap-3 bg-gradient-to-br from-gray-50 to-gray-100 hover:from-gray-100 hover:to-gray-150 p-3 rounded-xl transition-all duration-300 group border border-gray-200/50 hover:border-gray-300/50 hover:shadow-md"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <motion.div
                key={profileImage || "no-image"}
                className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center shadow-lg overflow-hidden"
                whileHover={{ rotate: 5 }}
                transition={{ type: "spring", stiffness: 400 }}
              >
                {profileImage ? (
                  <img
                    key={profileImage}
                    src={profileImage}
                    alt="Profile"
                    className="w-full h-full object-cover"
                    onError={() => {
                      setProfileImage(null);
                      localStorage.removeItem("profileImage");
                    }}
                  />
                ) : (
                  <User className="w-5 h-5 text-white" />
                )}
              </motion.div>
              <div className="flex-1 text-left">
                <p className="text-sm font-semibold text-slate-800 truncate">
                  {userInfo?.fullName || "Business Owner"}
                </p>
                <p className="text-xs text-slate-500 truncate">
                  {userInfo?.email || "View Profile"}
                </p>
              </div>
              <motion.div
                animate={{ rotate: 0 }}
                whileHover={{ rotate: 180 }}
                transition={{ duration: 0.3 }}
              >
                <ChevronDown className="h-4 w-4 text-slate-400 group-hover:text-slate-600" />
              </motion.div>
            </motion.button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-56 bg-white/95 backdrop-blur-lg border border-gray-200/60 shadow-xl rounded-xl"
          >
            <DropdownMenuLabel className="font-semibold text-slate-800">
              My Account
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-gray-200/60" />
            <DropdownMenuItem
              className="cursor-pointer hover:bg-gray-100 rounded-lg mx-1 focus:bg-gray-100"
              onClick={() => window.location.href = "/dashboard/profile"}
            >
              <UserCircle className="mr-2 h-4 w-4 text-blue-600" />
              <span>View Profile</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              className="cursor-pointer hover:bg-gray-100 rounded-lg mx-1 focus:bg-gray-100"
              onClick={() => window.location.href = "/dashboard/settings"}
            >
              <Settings className="mr-2 h-4 w-4 text-green-600" />
              <span>Account Settings</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-gray-200/60" />
            <DropdownMenuItem
              className="cursor-pointer hover:bg-red-50 text-red-600 rounded-lg mx-1 focus:bg-red-50 focus:text-red-700"
              onClick={() => logout()}
            >
              <LogOut className="mr-2 h-4 w-4" />
              <span className="font-medium">Logout</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );

  // ----------------------------
  // RETURN COMPONENT
  // ----------------------------
  return (
    <>
      {/* Desktop */}
      <motion.div
        className="hidden md:flex md:w-64 md:flex-col md:fixed inset-y-0 bg-white border-r border-gray-200"
        initial={{ x: -260 }}
        animate={{ x: 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      >
        <SidebarContent />
      </motion.div>

      {/* Mobile */}
      <div className="md:hidden fixed top-0 left-0 right-0 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2">
          <Building2 className="h-6 w-6 text-blue-600" />
          <h2 className="font-semibold text-slate-800">Business Portal</h2>
        </div>

        {mounted && (
          <Sheet>
            <SheetTrigger>
              <Button variant="outline" size="icon">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0">
              <SidebarContent />
            </SheetContent>
          </Sheet>
        )}
      </div>
    </>
  );
}
