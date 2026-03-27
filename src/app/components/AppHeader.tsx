"use client";

import { usePathname, useRouter } from "next/navigation";

const adminIconUrl = "https://www.figma.com/api/mcp/asset/967d585e-e237-40ce-af57-a054d3f8d665";
const helpIconUrl = "https://www.figma.com/api/mcp/asset/2110a52b-5423-44af-b3f3-7b0a30a38698";

export function AppHeader() {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname.startsWith("/admin/")) {
    return null;
  }

  return (
    <header className="sticky top-0 z-30 w-full bg-[rgba(255,255,255,0.8)] shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] backdrop-blur-[6px]">
      <div className="mx-auto flex w-full max-w-[1280px] items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <div className="text-xl font-extrabold uppercase tracking-[-0.5px] text-[#064e3b]">
          Digital Concierge
        </div>

        <div className="flex items-center gap-4 sm:gap-8">
          <button
            aria-label="Admin"
            className="flex items-center gap-2 rounded-[4px] px-2 py-1 transition-colors hover:bg-[rgba(6,78,59,0.08)]"
            onClick={() => router.push("/admin/dashboard")}
            type="button"
          >
            <img alt="Admin" className="h-[15.833px] w-[15.833px]" src={adminIconUrl} />
            <span className="text-sm font-bold text-[#064e3b]">Admin</span>
          </button>

          <button
            aria-label="Help"
            className="flex items-center rounded-[4px] p-2 transition-colors hover:bg-[rgba(6,78,59,0.08)]"
            type="button"
          >
            <img alt="Help" className="h-[15.833px] w-[15.833px]" src={helpIconUrl} />
          </button>
        </div>
      </div>

      <div className="h-px w-full bg-[#f1f5f9]" />
    </header>
  );
}
