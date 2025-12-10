"use client"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import {
  Building2,
  ClipboardList,
  LayoutDashboard,
  Menu,
  Settings,
  Users,
  ChevronRight,
  Shield,
  LogOut,
  User,
  UserCircle,
  ChevronDown,
  Camera,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import { logout } from "@/lib/logout"
import { parseJwt } from "@/lib/token"

// -----------------------------------------------------------------------------
// 1. NAVIGATION DATA & CUSTOMIZATION
// -----------------------------------------------------------------------------
const primaryNavItems = [
  { 
    label: "Dashboard", 
    href: "/admin/dashboard", 
    icon: LayoutDashboard,
    color: "from-blue-600 to-cyan-600"
  },
  { 
    label: "Businesses", 
    href: "/admin/businesses", 
    icon: Building2,
    color: "from-purple-600 to-pink-600"
  },
  { 
    label: "Applications", 
    href: "/admin/applications", 
    icon: ClipboardList,
    color: "from-orange-600 to-red-600"
  },
  { 
    label: "Users", 
    href: "/admin/users", 
    icon: Users,
    color: "from-green-600 to-emerald-600"
  },
]

const settingsNavItem = { 
  label: "Settings", 
  href: "/admin/settings", 
  icon: Settings,
  color: "from-gray-600 to-slate-600"
}

// Animation variants
const fadeSlide = {
  hidden: { opacity: 0, x: -10 },
  show: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.3, ease: "easeOut" as const },
  },
}

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
}

// -----------------------------------------------------------------------------
// 2. NAV LINKS COMPONENT (WITH FRAMER MOTION)
// -----------------------------------------------------------------------------
const NavLinks = ({
  items,
  withSheetClose = false,
}: {
  items: typeof primaryNavItems | typeof settingsNavItem[]
  withSheetClose?: boolean
}) => {
  const pathname = usePathname()
  const [hovered, setHovered] = useState<string | null>(null)

  return (
    <motion.nav 
      className="flex flex-col gap-1 px-3 py-2"
      variants={staggerContainer}
      initial="hidden"
      animate="show"
    >
      {items.map((item) => {
        const Icon = item.icon
        const isActive =
          pathname === item.href || pathname.startsWith(`${item.href}/`)

        const linkContent = (
          <motion.div
            variants={fadeSlide}
            whileHover={{ scale: 1.02, x: 4 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.2 }}
            onMouseEnter={() => setHovered(item.href)}
            onMouseLeave={() => setHovered(null)}
          >
            <Link
              href={item.href}
              className={cn(
                "relative flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-300 overflow-hidden group",
                isActive
                  ? "bg-white/10 text-white shadow-lg backdrop-blur-sm"
                  : "text-gray-300 hover:bg-white/5 hover:text-white"
              )}
            >
              {/* Active Indicator */}
              {isActive && (
                <motion.div
                  layoutId="activeIndicator"
                  className={cn(
                    "absolute left-0 top-0 bottom-0 w-1 rounded-r-full",
                    `bg-gradient-to-b ${item.color}`
                  )}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                />
              )}

              {/* Icon with gradient background */}
              <motion.div
                className={cn(
                  "w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-300",
                  isActive
                    ? `bg-gradient-to-br ${item.color} text-white shadow-lg`
                    : "bg-white/5 text-gray-300 group-hover:bg-white/10"
                )}
                whileHover={{ rotate: [0, -10, 10, 0] }}
                transition={{ duration: 0.5 }}
              >
                <Icon className="h-5 w-5" />
              </motion.div>

              <span className="flex-1">{item.label}</span>

              {/* Chevron indicator */}
              <AnimatePresence>
                {(isActive || hovered === item.href) && (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ChevronRight className="h-4 w-4 text-gray-400" />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Hover effect background */}
              {!isActive && (
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent"
                  initial={{ x: "-100%" }}
                  whileHover={{ x: "100%" }}
                  transition={{ duration: 0.6 }}
                />
              )}
            </Link>
          </motion.div>
        )

        return withSheetClose ? (
          <SheetClose asChild key={item.href}>
            {linkContent}
          </SheetClose>
        ) : (
          <div key={item.href}>{linkContent}</div>
        )
      })}
    </motion.nav>
  )
}

// -----------------------------------------------------------------------------
// 3. PROFILE SECTION COMPONENT
// -----------------------------------------------------------------------------
const ProfileSection = () => {
  const [profileImage, setProfileImage] = useState<string | null>(null)
  const [userInfo, setUserInfo] = useState<{
    fullName: string;
    email: string;
  } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const loadUserData = () => {
      if (typeof window !== "undefined") {
        // Load user info
        const storedUser = localStorage.getItem("user")
        if (storedUser) {
          try {
            const user = JSON.parse(storedUser)
            setUserInfo({
              fullName: user.fullName || "Admin User",
              email: user.email || "",
            })
          } catch (e) {
            console.error("Failed to parse user data")
          }
        } else {
          const token = localStorage.getItem("accessToken") || localStorage.getItem("token")
          if (token) {
            const decoded = parseJwt(token)
            if (decoded?.email) {
              setUserInfo({
                fullName: "Admin User",
                email: decoded.email,
              })
            }
          }
        }

        // Load profile image
        const storedImage = localStorage.getItem("adminProfileImage")
        setProfileImage(storedImage || null)
      }
    }

    loadUserData()

    // Listen for profile image updates
    const handleProfileImageUpdate = (e: Event) => {
      const customEvent = e as CustomEvent
      if (customEvent.detail !== undefined) {
        setProfileImage(customEvent.detail)
      } else {
        const storedImage = localStorage.getItem("adminProfileImage")
        setProfileImage(storedImage || null)
      }
    }

    window.addEventListener("adminProfileImageUpdated", handleProfileImageUpdate)
    return () => {
      window.removeEventListener("adminProfileImageUpdated", handleProfileImageUpdate)
    }
  }, [])

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("Image size should be less than 5MB")
        return
      }

      if (!file.type.startsWith("image/")) {
        alert("Please upload an image file")
        return
      }

      const reader = new FileReader()
      reader.onloadend = () => {
        const imageData = reader.result as string
        setProfileImage(imageData)
        localStorage.setItem("adminProfileImage", imageData)
        window.dispatchEvent(new CustomEvent("adminProfileImageUpdated", { detail: imageData }))
      }
      reader.readAsDataURL(file)
    }
    if (e.target) {
      e.target.value = ""
    }
  }

  const getInitials = () => {
    if (!userInfo?.fullName) return "A"
    return userInfo.fullName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <div className="border-t border-white/10 p-4">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        className="hidden"
      />
      
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <motion.button
            className="w-full flex items-center gap-3 bg-white/5 hover:bg-white/10 p-3 rounded-xl transition-all duration-300 group border border-white/10 hover:border-white/20"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <motion.div
              className="relative w-11 h-11 rounded-full bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center shadow-lg overflow-hidden"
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
                    setProfileImage(null)
                    localStorage.removeItem("adminProfileImage")
                  }}
                />
              ) : (
                <User className="w-5 h-5 text-white" />
              )}
            </motion.div>
            <div className="flex-1 text-left">
              <p className="text-sm font-semibold text-white truncate">
                {userInfo?.fullName || "Admin User"}
              </p>
              <p className="text-xs text-blue-300/80 truncate">
                {userInfo?.email || "Administrator"}
              </p>
            </div>
            <motion.div
              animate={{ rotate: 0 }}
              whileHover={{ rotate: 180 }}
              transition={{ duration: 0.3 }}
            >
              <ChevronDown className="h-4 w-4 text-gray-400 group-hover:text-white" />
            </motion.div>
          </motion.button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="w-56 bg-white/95 backdrop-blur-lg border border-gray-200/60 shadow-xl rounded-xl"
        >
          <DropdownMenuLabel className="font-semibold text-slate-800">
            Admin Account
          </DropdownMenuLabel>
          <DropdownMenuSeparator className="bg-gray-200/60" />
          <DropdownMenuItem
            className="cursor-pointer hover:bg-gray-100 rounded-lg mx-1 focus:bg-gray-100"
            onClick={() => fileInputRef.current?.click()}
          >
            <Camera className="mr-2 h-4 w-4 text-blue-600" />
            <span>Change Profile Picture</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            className="cursor-pointer hover:bg-gray-100 rounded-lg mx-1 focus:bg-gray-100"
            onClick={() => window.location.href = "/admin/settings"}
          >
            <Settings className="mr-2 h-4 w-4 text-green-600" />
            <span>Settings</span>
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
  )
}

// -----------------------------------------------------------------------------
// 4. MAIN SIDEBAR COMPONENT (DARK BLUE BACKGROUND APPLIED)
// -----------------------------------------------------------------------------
export default function AdminSidebar() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const sidebarBackground = "bg-gradient-to-b from-gray-900 to-blue-950" // Gradient Background xooggan

  return (
    <>
      {/* Mobile top bar (Midabka xagga sare) */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-gray-100 bg-white px-4 py-3 shadow-md lg:hidden">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-lg font-semibold text-white shadow-md">
            BA
          </div>
          <div className="leading-tight">
            <p className="text-sm font-bold text-slate-900">Admin Console</p>
            <p className="text-xs text-slate-500">Business Registration</p>
          </div>
        </div>
        {mounted && (
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2 rounded-lg border-gray-300 shadow-sm">
                <Menu className="h-4 w-4" />
                <span>Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent
              side="left"
              className={cn("w-72 border-0 p-0 text-white", sidebarBackground)} // Sheet background la hagaajiyay
            >
              <SheetHeader className="px-5 py-4 border-b border-blue-800/60">
                <SheetTitle className="text-left text-white font-bold">Navigation Menu</SheetTitle>
              </SheetHeader>
              <div className="flex flex-col h-[calc(100%-60px)]"> {/* Height la hagaajiyay */}
                <div className="flex-1 overflow-y-auto">
                  <NavLinks items={primaryNavItems} withSheetClose />
                </div>
                {/* Settings Link at the bottom of the Sheet */}
                <div className="mt-auto">
                    <Separator className="bg-blue-800/60" />
                    <NavLinks items={[settingsNavItem]} withSheetClose />
                    <ProfileSection />
                </div>
              </div>
            </SheetContent>
          </Sheet>
        )}
      </div>

      {/* Desktop sidebar (Midabka asaasiga ah) */}
      <aside className={cn("fixed inset-y-0 left-0 z-20 hidden w-64 flex-col text-white shadow-2xl shadow-blue-900/50 lg:flex", sidebarBackground)}> {/* Gradient Background iyo Shadow la saaray */}
        {/* Main Navigation - Pushed to the top */}
        <div className="flex-1 overflow-y-auto pt-6"> {/* Padding yar oo la kordhiyay */}
          <NavLinks items={primaryNavItems} />
        </div>

        {/* Settings - Pushed to the bottom */}
        <div className="mt-auto px-3">
          <Separator className="bg-blue-800/60" />
          <NavLinks items={[settingsNavItem]} />
        </div>

        {/* Profile Section */}
        <ProfileSection />
      </aside>
    </>
  )
}