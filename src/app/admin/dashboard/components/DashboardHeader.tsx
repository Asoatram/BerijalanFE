const bellIconUrl = "https://www.figma.com/api/mcp/asset/d746fcdd-81ba-48d5-be93-b7ed3977f2d7";
const settingsIconUrl = "https://www.figma.com/api/mcp/asset/05a4207c-1fe1-4945-b664-af6b66d109d6";
const searchIconUrl = "https://www.figma.com/api/mcp/asset/7597c4b3-f39d-4a39-b09e-12669bf34b94";
const avatarUrl = "https://www.figma.com/api/mcp/asset/5d464004-7576-4268-bbba-1f757d0e8842";

export function DashboardHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-[rgba(241,245,249,0.65)] bg-[rgba(255,255,255,0.85)] px-4 py-4 backdrop-blur-[12px] sm:px-6 lg:px-16">
      <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-4">
        <div className="flex items-center gap-6 lg:gap-8">
          <p className="text-2xl font-bold tracking-[-1.2px] text-[#064e3b]">Vigi-Gate</p>
          <nav className="hidden items-center gap-2 sm:flex lg:gap-4">
            <button className="border-b-2 border-[#064e3b] px-1 py-1 text-base font-bold text-[#064e3b]" type="button">
              Dashboard
            </button>
            <button className="rounded-[2px] px-3 py-1 text-base text-[#64748b]" type="button">
              Visitors
            </button>
            <button className="rounded-[2px] px-3 py-1 text-base text-[#64748b]" type="button">
              Analytics
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 lg:gap-4">
          <label className="hidden items-center gap-2 rounded-[12px] bg-[#f1f5f9] px-3 py-2 lg:flex">
            <img alt="Search" className="h-[18px] w-[18px]" src={searchIconUrl} />
            <input
              className="w-[160px] bg-transparent text-sm text-[#6b7280] outline-none placeholder:text-[#6b7280]"
              placeholder="Search visitors..."
              type="text"
            />
          </label>

          <button className="rounded-[12px] p-2 transition-colors hover:bg-[rgba(6,78,59,0.08)]" type="button">
            <img alt="Notifications" className="h-5 w-4" src={bellIconUrl} />
          </button>
          <button className="rounded-[12px] p-2 transition-colors hover:bg-[rgba(6,78,59,0.08)]" type="button">
            <img alt="Settings" className="h-5 w-5" src={settingsIconUrl} />
          </button>

          <button className="rounded-[12px] border-2 border-[#afefdd] p-[2px]" type="button">
            <img alt="Admin profile" className="h-9 w-9 rounded-[10px] object-cover" src={avatarUrl} />
          </button>
        </div>
      </div>
    </header>
  );
}
