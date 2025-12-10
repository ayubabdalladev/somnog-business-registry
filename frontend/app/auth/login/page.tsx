"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { motion, type Variants } from "framer-motion"

import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { login } from "@/lib/api-client"
import { persistSession } from "@/lib/auth-client"

// -----------------------------------------------------------------------------
// 1. ZOD SCHEMA & TYPES (UNCHANGED)
// -----------------------------------------------------------------------------
const formSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
})

type FormValues = z.infer<typeof formSchema>

// -----------------------------------------------------------------------------
// 2. FRAMER MOTION VARIANTS (UNCHANGED)
// -----------------------------------------------------------------------------
const containerVariants: Variants = {
  hidden: { opacity: 0, y: 50 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 100,
      damping: 10,
      when: "beforeChildren",
      staggerChildren: 0.1,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

// -----------------------------------------------------------------------------
// 3. LOGIN PAGE COMPONENT (COLOR CHANGES APPLIED)
// -----------------------------------------------------------------------------
export default function LoginPage() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [pendingEmail, setPendingEmail] = useState<string | null>(null)

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  })

  const onSubmit = async (values: FormValues) => {
    setError(null)
    setPendingEmail(null)
    
    try {
      const response = await login(values)
      
      // Check if OTP verification is required
      if (response.requiresOTP || response.requiresVerification) {
        // Redirect to appropriate OTP page
        if (response.requiresVerification) {
          // Email not verified yet
          router.push(`/auth/verify-email?email=${encodeURIComponent(values.email)}`)
        } else if (response.requiresOTP) {
          // Login OTP required
          router.push(`/auth/verify-login?email=${encodeURIComponent(values.email)}`)
        }
        return
      }
      
      // Direct login (OTP disabled or successful)
      if (response.success && response.data?.user && response.data?.accessToken) {
        persistSession(response.data.accessToken, response.data.user.role)
        // Store user data for profile display
        localStorage.setItem("user", JSON.stringify(response.data.user))
        const destination = response.data.user.role === "ADMIN" ? "/admin/dashboard" : "/dashboard"
        router.replace(destination)
      } else {
        setError(response.message || "Login failed")
      }
    } catch (err) {
      let message = "Login failed"
      
      if (err instanceof Error) {
        message = err.message
        
        // Handle network errors
        if (message.includes("fetch")) {
          message = "Cannot connect to server. Please ensure the backend is running on http://localhost:4000"
        } else if (message.includes("NetworkError") || message.includes("Failed to fetch")) {
          message = "Network error. Please check your internet connection and ensure the backend server is running."
        }
      }
      
      setError(message)
      
      if (message.toLowerCase().includes("verify your email")) {
        setPendingEmail(values.email)
      }
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-blue-50 p-4"> {/* Changed bg-gray-50 to bg-blue-50 */}
      <motion.div
        className="w-full max-w-md bg-white rounded-xl shadow-2xl p-8 sm:p-10 border border-blue-100" // Changed border-gray-100 to border-blue-100
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Header Section */}
        <motion.div className="space-y-3 text-center" variants={itemVariants}>
          <p className="text-sm font-bold uppercase tracking-widest text-blue-600"> {/* Changed text-indigo-500 to text-blue-600 */}
            Welcome Back
          </p>
          <h1 className="text-3xl font-extrabold text-gray-900">
            Sign in to Your Account
          </h1>
          <p className="text-base text-gray-500">
            Access your business or admin dashboard securely.
          </p>
        </motion.div>

        {/* Login Form */}
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="mt-8 space-y-6"
          >
            {/* Email Field */}
            <motion.div variants={itemVariants}>
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-semibold text-gray-700">
                      Email
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="you@example.com"
                        type="email"
                        autoComplete="email"
                        {...field}
                        className="py-6 border-gray-300 focus:border-blue-500 focus:ring-blue-500 transition duration-150" // Changed focus-border/ring-indigo-500 to blue-500
                      />
                    </FormControl>
                    <FormMessage className="text-red-500 text-sm" />
                  </FormItem>
                )}
              />
            </motion.div>

            {/* Password Field */}
            <motion.div variants={itemVariants}>
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-semibold text-gray-700">
                      Password
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="••••••••"
                        type="password"
                        autoComplete="current-password"
                        {...field}
                        className="py-6 border-gray-300 focus:border-blue-500 focus:ring-blue-500 transition duration-150" // Changed focus-border/ring-indigo-500 to blue-500
                      />
                    </FormControl>
                    <FormMessage className="text-red-500 text-sm" />
                  </FormItem>
                )}
              />
            </motion.div>

            {/* Error Message */}
            {error ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }} 
                animate={{ opacity: 1, scale: 1 }} 
                className="rounded-lg border-2 border-red-200 bg-red-50 p-3 text-sm text-red-700 font-medium"
              >
                <div>{error}</div>
                {pendingEmail ? (
                  <button
                    type="button"
                    onClick={() => router.push(`/auth/verify-otp?email=${encodeURIComponent(pendingEmail)}`)}
                    className="mt-2 inline-flex items-center font-semibold text-blue-700 hover:underline underline-offset-4"
                  >
                    Fadlan geli OTP-ga halkan
                  </button>
                ) : null}
              </motion.div>
            ) : null}

            {/* Submit Button */}
            <motion.div variants={itemVariants}>
              <Button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 h-auto text-base font-semibold transition duration-200 shadow-md hover:shadow-lg disabled:opacity-75" // Changed bg/hover-indigo to blue
                disabled={form.formState.isSubmitting}
              >
                <motion.span
                  key={form.formState.isSubmitting ? "loading" : "ready"}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.2 }}
                >
                  {form.formState.isSubmitting ? "Signing in..." : "Sign in"}
                </motion.span>
              </Button>
            </motion.div>
          </form>
        </Form>
        
        {/* Footer Link */}
        <motion.p className="text-center text-sm text-gray-600 mt-6" variants={itemVariants}>
          New here?{" "}
          <Link
            href="/auth/register"
            className="font-bold text-blue-600 underline-offset-4 hover:underline hover:text-blue-700 transition duration-150" // Changed text/hover-indigo to blue
          >
            Create an account
          </Link>
        </motion.p>
      </motion.div>
    </div>
  )
}
