const footerLinks = ["Privacy Policy", "Terms of Service", "Support"];

export function SystemFooter() {
  return (
    <footer className="border-t border-[#e2e8f0] bg-[#f8fafc] pb-6 pt-[25px]">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col items-start justify-between gap-3 px-4 sm:px-6 md:flex-row md:items-center md:gap-6 lg:px-16">
        <p className="text-[14px] font-bold leading-5 text-[#064e3b]">DIGITAL CONCIERGE</p>
        <p className="text-[12px] leading-4 tracking-[0.3px] text-[#64748b]">
          © 2024 Digital Concierge. System Status: Operational
        </p>
        <nav className="flex items-center gap-6 text-[12px] leading-4 tracking-[0.3px] text-[#64748b]">
          {footerLinks.map((link) => (
            <span key={link}>{link}</span>
          ))}
        </nav>
      </div>
    </footer>
  );
}
