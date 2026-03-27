const powerIconUrl = "https://www.figma.com/api/mcp/asset/2757ce77-3781-4033-9e74-3bcfd02e0189";

export function DashboardFooter() {
  return (
    <footer className="mt-8 border-t border-[rgba(226,232,240,0.5)] bg-[#f8fafc] px-4 py-10 sm:px-6 lg:px-20">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[1.2px] text-[#064e3b]">
            © 2024 Vigi-Gate Digital Concierge. System Status: All Systems Operational.
          </p>
          <div className="mt-2 flex gap-6 text-xs uppercase tracking-[1.2px] text-[#94a3b8]">
            <span>Privacy Policy</span>
            <span>Security Protocol</span>
            <span>Support</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <p className="text-[10px] font-bold uppercase tracking-[-0.5px] text-[#064e3b]/50">Powered by Sentinal Core</p>
          <span className="flex h-8 w-8 items-center justify-center rounded-[2px] bg-[#064e3b]">
            <img alt="Power" className="h-[12px] w-[10px]" src={powerIconUrl} />
          </span>
        </div>
      </div>
    </footer>
  );
}
