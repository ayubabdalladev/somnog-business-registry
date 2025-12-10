"use client"

import Link from "next/link"
import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { motion } from "framer-motion" // 👈 Framer Motion ayaa la soo galiyay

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
import { register } from "@/lib/api-client"
import type { Variants } from "framer-motion"

// -----------------------------------------------------------------------------
// 1. ZOD SCHEMA & TYPES (UNCHANGED)
// -----------------------------------------------------------------------------
const formSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().email("Enter a valid email address"),
  phoneNumber: z.string().optional(),
  password: z.string().min(6, "Password must be at least 6 characters"),
})

type FormValues = z.infer<typeof formSchema>

// -----------------------------------------------------------------------------
// 2. FRAMER MOTION VARIANTS (Animation Settings)
// -----------------------------------------------------------------------------
const containerVariants: Variants = {
  hidden: { opacity: 0, y: 50 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 100,
      damping: 15,
      when: "beforeChildren",
      staggerChildren: 0.1, // Elementiyada kale si tartiib ah ayay u soo muuqanayaan
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

// -----------------------------------------------------------------------------
// 3. REGISTER PAGE COMPONENT
// -----------------------------------------------------------------------------
export default function RegisterPage() {
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [lastEmail, setLastEmail] = useState<string | null>(null)

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phoneNumber: "",
      password: "",
    },
  })

  const onSubmit = async (values: FormValues) => {
    setError(null)
    setSuccess(null)

    try {
      const response = await register(values)
      
      if (response.success) {
        if (response.requiresVerification) {
          setLastEmail(values.email)
          setSuccess("Registration successful! Redirecting to OTP verification...")
          
          // Redirect to OTP verification page
          setTimeout(() => {
            window.location.href = `/auth/verify-email?email=${encodeURIComponent(values.email)}`
          }, 1500)
        } else {
          // Direct registration (OTP disabled)
          setSuccess("Registration successful! Redirecting to login...")
          setTimeout(() => {
            window.location.href = "/auth/login"
          }, 1500)
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Registration failed"
      setError(message)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-blue-50 p-4">
      {/* Main Animated Container */}
      <motion.div
        className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 sm:p-10 border border-blue-100"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Header Section */}
        <motion.div className="space-y-3 text-center" variants={itemVariants}>
          <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
            Join Our Community
          </p>
          <h1 className="text-3xl font-extrabold text-gray-900">
            Create an Account
          </h1>
          <p className="text-base text-gray-500">
            Register to start your business application journey.
          </p>
        </motion.div>

        {/* Registration Form */}
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="mt-8 space-y-6"
          >
            {/* Full Name Field */}
            <motion.div variants={itemVariants}>
              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-semibold text-gray-700">
                      Full name
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Amina Ali"
                        autoComplete="name"
                        {...field}
                        className="py-6 border-gray-300 focus:border-blue-500 focus:ring-blue-500 transition duration-150"
                      />
                    </FormControl>
                    <FormMessage className="text-red-500 text-sm" />
                  </FormItem>
                )}
              />
            </motion.div>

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
                        placeholder="amina@example.com"
                        type="email"
                        autoComplete="email"
                        {...field}
                        className="py-6 border-gray-300 focus:border-blue-500 focus:ring-blue-500 transition duration-150"
                      />
                    </FormControl>
                    <FormMessage className="text-red-500 text-sm" />
                  </FormItem>
                )}
              />
            </motion.div>

            {/* Phone Number Field */}
            <motion.div variants={itemVariants}>
              <FormField
                control={form.control}
                name="phoneNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-semibold text-gray-700">
                      Phone number (optional)
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="+252 61 2345678"
                        type="tel"
                        autoComplete="tel"
                        {...field}
                        className="py-6 border-gray-300 focus:border-blue-500 focus:ring-blue-500 transition duration-150"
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
                        placeholder="Create a secure password"
                        type="password"
                        autoComplete="new-password"
                        {...field}
                        className="py-6 border-gray-300 focus:border-blue-500 focus:ring-blue-500 transition duration-150"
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
                {error}
              </motion.div>
            ) : null}

            {/* Success Message */}
            {success ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-lg border-2 border-green-200 bg-green-50 p-3 text-sm text-green-700 font-medium"
              >
                <div>{success}</div>
                {lastEmail ? (
                  <div className="mt-2 text-blue-700">
                    <Link
                      href={`/auth/verify-otp?email=${encodeURIComponent(lastEmail)}`}
                      className="font-semibold underline underline-offset-4"
                    >
                      Tag bogga OTP si aad u xaqiijiso
                    </Link>
                  </div>
                ) : null}
              </motion.div>
            ) : null}

            {/* Submit Button */}
            <motion.div variants={itemVariants}>
              <Button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 h-auto text-base font-semibold transition duration-200 shadow-md hover:shadow-lg disabled:opacity-75"
                disabled={form.formState.isSubmitting}
              >
                <motion.span
                  key={form.formState.isSubmitting ? "loading" : "ready"}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.2 }}
                >
                  {form.formState.isSubmitting ? "Creating account..." : "Sign up"}
                </motion.span>
              </Button>
            </motion.div>
          </form>
        </Form>

        {/* Footer Link */}
        <motion.p className="text-center text-sm text-gray-600 mt-6" variants={itemVariants}>
          Already registered?{" "}
          <Link
            href="/auth/login"
            className="font-bold text-blue-600 underline-offset-4 hover:underline hover:text-blue-700 transition duration-150"
          >
            Sign in
          </Link>
        </motion.p>
      </motion.div>
    </div>
  )
}
