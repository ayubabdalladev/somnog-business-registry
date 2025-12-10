import type { ReactNode } from "react"

import AdminSidebar from "@/components/admin/AdminSidebar"

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 lg:flex-row">
      <AdminSidebar />
      <div className="flex flex-1 flex-col lg:ml-64">
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  )
}
