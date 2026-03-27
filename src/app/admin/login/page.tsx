import { AdminLoginForm } from "./components/AdminLoginForm";
import type { AdminLoginCopy } from "./types";

const copy: AdminLoginCopy = {
  title: "Admin Access",
  subtitle: ["Enter your credentials to manage the Vigi-Gate", "system."],
  emailLabel: "Email Address",
  passwordLabel: "Password",
  signInLabel: "Sign In",
};

export default function AdminLoginPage() {
  return (
    <main className="relative min-h-[calc(100vh-80px)] overflow-hidden bg-[#f8f9fa]">
      <div className="pointer-events-none absolute -right-32 -top-24 h-[410px] w-[512px] rounded-[12px] bg-[rgba(0,52,43,0.05)] blur-[60px]" />
      <div className="pointer-events-none absolute -bottom-12 -left-16 h-[307px] w-[384px] rounded-[12px] bg-[rgba(0,77,64,0.05)] blur-[50px]" />

      <section className="relative z-10 mx-auto flex w-full max-w-[1280px] justify-center px-4 pb-20 pt-12 sm:px-6 sm:pt-20 lg:px-20 lg:pt-28">
        <AdminLoginForm copy={copy} />
      </section>

      <footer className="relative z-10 pb-8">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col items-center justify-center gap-4 px-4 text-center sm:px-6 md:flex-row md:text-left lg:px-10">
          <p className="text-[12px] font-semibold uppercase tracking-[0.3px] text-[#94a3b8]">
            © 2024 Vigi-Gate Security Systems. All rights reserved.
          </p>
          <div className="flex items-center gap-6 text-[12px] font-semibold uppercase tracking-[0.3px] text-[#94a3b8]">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Support</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
