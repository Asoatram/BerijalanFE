"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

function navClass(isActive: boolean): string {
  if (isActive) {
    return "border-b-2 border-[#064e3b] px-1 py-1 text-base font-bold text-[#064e3b]";
  }

  return "rounded-[2px] px-3 py-1 text-base text-[#64748b] transition-colors hover:text-[#064e3b]";
}

export function AdminHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-[rgba(241,245,249,0.65)] bg-[rgba(255,255,255,0.85)] px-4 py-4 backdrop-blur-[12px] sm:px-6 lg:px-16">
      <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-4">
        <div className="flex items-center gap-6 lg:gap-8">
          <p className="text-2xl font-bold tracking-[-1.2px] text-[#064e3b]">Vigi-Gate</p>
          <nav className="flex items-center gap-2 lg:gap-4">
            <Link className={navClass(pathname === "/admin/dashboard")} href="/admin/dashboard">
              Dashboard
            </Link>
            <Link className={navClass(pathname === "/admin/intelligence")} href="/admin/intelligence">
              Intelligence
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
