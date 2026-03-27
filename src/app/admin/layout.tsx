import type { ReactNode } from "react";
import { AdminHeader } from "./components/AdminHeader";
import { AdminRouteGuard } from "./components/AdminRouteGuard";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f8f9fa]">
      <AdminRouteGuard />
      <AdminHeader />
      {children}
    </div>
  );
}
