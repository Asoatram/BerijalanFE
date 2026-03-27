"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { adminLogin } from "../api/client";
import type { AdminLoginCopy } from "../types";

const shieldIconUrl = "https://www.figma.com/api/mcp/asset/95cbb420-b0e6-4ca4-bf50-7f61d95b8fb0";
const emailIconUrl = "https://www.figma.com/api/mcp/asset/5a9e8c69-dfde-4c67-a68f-c852c86696ac";
const passwordIconUrl = "https://www.figma.com/api/mcp/asset/48c29b97-70d2-493a-813c-ee12fd7ef4a6";
const signInArrowUrl = "https://www.figma.com/api/mcp/asset/365ea01c-4566-455a-85bf-b27aef65fe2a";

type AdminLoginFormProps = {
  copy: AdminLoginCopy;
};

function LabeledInput({
  iconUrl,
  label,
  onChange,
  placeholder,
  type,
  value,
}: {
  iconUrl: string;
  label: string;
  onChange: (value: string) => void;
  placeholder: string;
  type: "email" | "password";
  value: string;
}) {
  return (
    <label className="w-full">
      <span className="text-[12px] font-semibold uppercase tracking-[1.2px] text-[#00342b]">{label}</span>
      <div className="relative mt-2">
        <img alt="" className="pointer-events-none absolute left-4 top-1/2 h-4 w-5 -translate-y-1/2" src={iconUrl} />
        <input
          className="h-14 w-full rounded-[4px] border border-transparent bg-[#e7e8e9] pl-12 pr-4 text-base text-[#191c1d] outline-none transition-colors placeholder:text-[#707975] focus:border-[#004d40]"
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          type={type}
          value={value}
        />
      </div>
    </label>
  );
}

export function AdminLoginForm({ copy }: AdminLoginFormProps) {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!email.trim() || !password.trim()) {
      setErrorMessage("Email and password are required.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await adminLogin(email.trim(), password, rememberMe);

      if (result.type === "mfa_required") {
        localStorage.setItem("vigi_auth_data", JSON.stringify(result.raw));
        setSuccessMessage(`MFA required. Methods: ${result.methods.join(", ")}`);
        return;
      }

      localStorage.setItem("vigi_auth_data", JSON.stringify(result.raw));
      localStorage.setItem("vigi_access_token", result.accessToken);
      localStorage.setItem("vigi_refresh_token", result.refreshToken);
      localStorage.setItem("vigi_token_type", result.tokenType);
      localStorage.setItem("vigi_user", JSON.stringify(result.user));

      const maxAge = rememberMe ? Math.max(result.expiresIn, 60 * 60 * 24 * 30) : result.expiresIn;
      const secure = typeof window !== "undefined" && window.location.protocol === "https:";
      document.cookie = [
        `vigi_access_token=${encodeURIComponent(result.accessToken)}`,
        "Path=/",
        `Max-Age=${maxAge}`,
        "SameSite=Lax",
        secure ? "Secure" : "",
      ]
        .filter(Boolean)
        .join("; ");

      const nextPath = searchParams.get("next");
      const redirectTarget = nextPath && nextPath.startsWith("/admin") ? nextPath : "/admin/dashboard";
      setSuccessMessage(`Signed in as ${result.user.name} (${result.user.role}). Redirecting...`);
      window.location.assign(redirectTarget);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Sign in failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-[448px]">
      <form
        className="overflow-hidden rounded-[8px] bg-white shadow-[0px_32px_64px_-12px_rgba(25,28,29,0.06)]"
        onSubmit={handleSubmit}
      >
        <div className="px-6 pb-10 pt-10 sm:px-12 sm:pb-16 sm:pt-12">
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[12px] bg-[#004d40] shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]">
              <img alt="Security shield" className="h-[25px] w-5" src={shieldIconUrl} />
            </div>

            <h1 className="mt-6 text-[30px] font-extrabold tracking-[-0.75px] text-[#00342b]">
              {copy.title}
            </h1>
            <div className="mt-2 text-[14px] leading-[22.75px] text-[#3f4945]">
              {copy.subtitle.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-6">
            <LabeledInput
              iconUrl={emailIconUrl}
              label={copy.emailLabel}
              onChange={setEmail}
              placeholder="admin@vigi-gate.com"
              type="email"
              value={email}
            />

            <LabeledInput
              iconUrl={passwordIconUrl}
              label={copy.passwordLabel}
              onChange={setPassword}
              placeholder="••••••••••••"
              type="password"
              value={password}
            />

            <label className="flex cursor-pointer items-center gap-2 text-sm text-[#3f4945]">
              <input
                checked={rememberMe}
                className="h-4 w-4 rounded border-[#94a3b8] accent-[#004d40]"
                onChange={(event) => setRememberMe(event.target.checked)}
                type="checkbox"
              />
              <span>Remember Me</span>
            </label>

            <button
              className="mt-2 flex h-14 w-full items-center justify-center gap-2 rounded-[4px] text-[18px] font-bold text-white transition-all hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isSubmitting}
              style={{
                backgroundImage:
                  "linear-gradient(170.9605171966449deg, rgb(0, 52, 43) 0%, rgb(0, 77, 64) 100%)",
              }}
              type="submit"
            >
              <span>{isSubmitting ? "Signing In..." : copy.signInLabel}</span>
              <img alt="Arrow right" className="h-[18px] w-[18px]" src={signInArrowUrl} />
            </button>

            {errorMessage ? (
              <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {errorMessage}
              </p>
            ) : null}

            {successMessage ? (
              <p className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                {successMessage}
              </p>
            ) : null}
          </div>
        </div>

        <div className="h-1 w-full bg-[#afefdd]" />
      </form>

      <div className="mt-8 flex flex-col items-center gap-4">
        <p className="text-center text-[10px] font-bold uppercase tracking-[2px] text-[#707975]">
          Secure Management Portal | System V4.0
        </p>

        <div className="flex items-center gap-2 rounded-[12px] bg-[#f3f4f5] px-4 py-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#afefdd]" />
          <p className="text-[11px] font-medium text-[#3f4945]">All security protocols active</p>
        </div>
      </div>
    </div>
  );
}
