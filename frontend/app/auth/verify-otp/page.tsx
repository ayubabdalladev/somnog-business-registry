"use client"
import { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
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
import { verifyOtp } from "@/lib/api-client"

const formSchema = z.object({
  email: z.string().email("Email sax ah geli"),
  otp: z
    .string()
    .min(6, "OTP waa inuu ahaadaa 6 lambar")
    .max(6, "OTP waa inuu ahaadaa 6 lambar"),
})

type FormValues = z.infer<typeof formSchema>

const containerVariants: Variants = {
  hidden: { opacity: 0, y: 50 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 100, damping: 10, staggerChildren: 0.08 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

function VerifyOtpContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const emailFromQuery = searchParams.get("email") ?? ""

  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: emailFromQuery,
      otp: "",
    },
  })

  useEffect(() => {
    if (emailFromQuery) {
      form.setValue("email", emailFromQuery)
    }
  }, [emailFromQuery, form])

  const onSubmit = async (values: FormValues) => {
    setError(null)
    setSuccess(null)
    try {
      await verifyOtp(values)
      setSuccess("OTP waa la xaqiijiyay. Hadda waad gali kartaa.")
      setTimeout(() => router.replace("/auth/login"), 1000)
    } catch (err) {
      const message = err instanceof Error ? err.message : "OTP verification failed"
      setError(message)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-blue-50 p-4">
      <motion.div
        className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 sm:p-10 border border-blue-100"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div className="space-y-3 text-center" variants={itemVariants}>
          <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
            Xaqiiji Email-ka
          </p>
          <h1 className="text-3xl font-extrabold text-gray-900">Geli OTP-ga</h1>
          <p className="text-base text-gray-500">
            Fiiri email-kaaga OTP-ga 6-lambar ah ee laguu soo diray, kadib geli halkan.
          </p>
        </motion.div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-8 space-y-6">
            <motion.div variants={itemVariants}>
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-semibold text-gray-700">Email</FormLabel>
                    <FormControl>
                      <Input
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

            <motion.div variants={itemVariants}>
              <FormField
                control={form.control}
                name="otp"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-semibold text-gray-700">OTP (6 lambar)</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="123456"
                        {...field}
                        className="py-6 border-gray-300 focus:border-blue-500 focus:ring-blue-500 transition duration-150 tracking-widest text-center"
                      />
                    </FormControl>
                    <FormMessage className="text-red-500 text-sm" />
                  </FormItem>
                )}
              />
            </motion.div>

            {error ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-lg border-2 border-red-200 bg-red-50 p-3 text-sm text-red-700 font-medium"
              >
                {error}
              </motion.div>
            ) : null}

            {success ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-lg border-2 border-green-200 bg-green-50 p-3 text-sm text-green-700 font-medium"
              >
                {success}
              </motion.div>
            ) : null}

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
                  {form.formState.isSubmitting ? "Hubinaya..." : "Xaqiiji OTP"}
                </motion.span>
              </Button>
            </motion.div>
          </form>
        </Form>

        <motion.p className="text-center text-sm text-gray-600 mt-6" variants={itemVariants}>
          Ma helin OTP? Ku celi login si OTP cusub laguu soo diro.{" "}
          <Link
            href="/auth/login"
            className="font-bold text-blue-600 underline-offset-4 hover:underline hover:text-blue-700 transition duration-150"
          >
            Ku laabo login
          </Link>
        </motion.p>
      </motion.div>
    </div>
  )
}

export default function VerifyOtpPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-blue-50 p-4">Loading...</div>}>
      <VerifyOtpContent />
    </Suspense>
  )
}
