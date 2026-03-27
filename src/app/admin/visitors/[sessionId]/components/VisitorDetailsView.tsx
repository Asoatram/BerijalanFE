import Link from "next/link";
import type { VisitorDetail } from "../types";

type VisitorDetailsViewProps = {
  detail: VisitorDetail;
  isCheckingOut: boolean;
  onForceCheckout: () => void;
};

function riskBadgeTone(riskLevel: VisitorDetail["riskLevel"]) {
  if (riskLevel === "HIGH") {
    return "bg-[#ba1a1a] text-white";
  }
  if (riskLevel === "MEDIUM") {
    return "bg-[#ffddaa] text-[#4e2013]";
  }
  if (riskLevel === "LOW") {
    return "bg-[#afefdd] text-[#00201a]";
  }
  return "bg-[#e7e8e9] text-[#3f4945]";
}

function statusTone(status: VisitorDetail["status"]) {
  if (status === "ACTIVE") {
    return "bg-[#afefdd] text-[#00201a]";
  }
  if (status === "CHECKED_OUT") {
    return "bg-[#e7e8e9] text-[#3f4945]";
  }
  return "bg-[#ffddaa] text-[#4e2013]";
}

export function VisitorDetailsView({ detail, isCheckingOut, onForceCheckout }: VisitorDetailsViewProps) {
  const nameParts = detail.name.split(" ");
  const firstName = nameParts.slice(0, 1).join(" ");
  const lastName = nameParts.slice(1).join(" ");

  return (
    <main className="min-h-[calc(100vh-80px)] bg-[#f8f9fa]">
      <section className="mx-auto flex w-full max-w-[1600px] flex-col gap-8 px-4 pb-16 pt-10 sm:px-8 lg:px-16">
        <div className="flex items-center gap-2 text-sm">
          <Link className="font-medium text-[#3f4945] transition hover:text-[#00342b]" href="/admin/dashboard">
            Visitors
          </Link>
          <span className="text-[#707975]">{">"}</span>
          <span className="font-medium text-[#191c1d]">{detail.name}</span>
        </div>

        <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
          <aside className="xl:col-span-4">
            <div className="rounded-[8px] bg-white p-8">
              <div className={`mb-6 inline-flex rounded-[12px] px-4 py-2 text-xs font-bold tracking-[1.2px] ${statusTone(detail.status)}`}>
                {detail.status.replace("_", " ")}
              </div>
              <h1 className="text-[44px] font-extrabold leading-[44px] tracking-[-0.9px] text-[#00342b]">
                {firstName}
                <br />
                {lastName || "-"}
              </h1>
              <p className="mt-3 text-2xl leading-none text-[#3f4945]">{detail.verificationLabel}</p>
            </div>
          </aside>

          <section className="space-y-8 xl:col-span-8">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <article className="rounded-[8px] bg-[#f3f4f5] p-8">
                <p className="text-xs font-bold uppercase tracking-[1.2px] text-[#3f4945]">National Identity (NIK)</p>
                <p className="mt-3 text-[38px] font-bold leading-[42px] tracking-[-0.6px] text-[#191c1d]">{detail.nik}</p>
                <p className="mt-6 text-sm font-semibold text-[#00342b]">{detail.kycStatusLabel}</p>
              </article>

              <article className="rounded-[8px] bg-[#f3f4f5] p-8">
                <p className="text-xs font-bold uppercase tracking-[1.2px] text-[#3f4945]">Purpose of Visit</p>
                <p className="mt-3 text-[38px] font-bold leading-[42px] tracking-[-0.6px] text-[#191c1d]">{detail.purposeTitle}</p>
              </article>
            </div>

            <article className="flex flex-col justify-between gap-6 rounded-[8px] bg-[#f3f4f5] p-8 md:flex-row md:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[1.2px] text-[#3f4945]">Check-in Time</p>
                <div className="mt-2 flex flex-wrap items-baseline gap-3">
                  <p className="text-5xl font-extrabold leading-none text-[#191c1d]">{detail.checkinTimeLabel}</p>
                  <p className="text-2xl font-medium text-[#3f4945]">{detail.checkinDateLabel}</p>
                </div>
              </div>

              <div className="text-left md:text-right">
                <p className="text-xs font-bold uppercase tracking-[1.2px] text-[#3f4945]">Duration</p>
                <p className="mt-2 text-[34px] font-bold leading-none text-[#00342b]">{detail.durationLabel}</p>
              </div>
            </article>

            <article className="rounded-[8px] border-l-4 border-[#00342b] bg-white p-8 shadow-[0_1px_2px_0_rgba(0,0,0,0.05)]">
              <div className="flex items-center gap-3">
                <div className="inline-flex size-10 items-center justify-center rounded-[12px] bg-[#afefdd] text-xs font-bold text-[#00342b]">RA</div>
                <h2 className="text-[34px] font-bold leading-none text-[#191c1d]">Risk Analysis</h2>
              </div>

              <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-center">
                <div className="relative flex size-24 shrink-0 items-center justify-center rounded-full border-[6px] border-[#00342b]">
                  <span className="text-[34px] font-extrabold leading-none text-[#00342b]">{String(detail.riskScore).padStart(2, "0")}</span>
                </div>

                <div>
                  <span className={`inline-block rounded-[2px] px-2 py-1 text-[10px] font-bold uppercase tracking-[1px] ${riskBadgeTone(detail.riskLevel)}`}>
                    {detail.riskLevel} Risk
                  </span>
                  <p className="mt-3 max-w-[680px] text-[26px] leading-[42px] text-[#191c1d]">{detail.riskDescription}</p>
                </div>
              </div>
            </article>

            <article className="flex flex-col gap-5 rounded-[8px] bg-[rgba(255,218,214,0.2)] p-8 md:flex-row md:items-center md:justify-between">
              <div>
                <h3 className="text-2xl font-bold text-[#93000a]">Emergency Protocols</h3>
                <p className="mt-2 text-sm text-[#93000a]">Immediate administrative termination of current access session.</p>
              </div>

              <button
                className="h-12 rounded-[4px] bg-[#ba1a1a] px-8 text-xl font-bold text-white transition hover:bg-[#a41717] disabled:cursor-not-allowed disabled:opacity-40"
                disabled={!detail.actions.canForceCheckout || isCheckingOut}
                onClick={onForceCheckout}
                type="button"
              >
                {isCheckingOut ? "Processing..." : "Force Check Out"}
              </button>
            </article>
          </section>
        </div>

        <footer className="flex flex-col gap-4 border-t border-[#e7e8e9] pt-8 text-xs md:flex-row md:items-center md:justify-between">
          <p className="font-medium tracking-[0.3px] text-[#3f4945]">{detail.systemLogLabel}</p>
          <div className="flex gap-6">
            <button
              className="text-xs font-bold uppercase tracking-[1.2px] text-[#00342b] disabled:cursor-not-allowed disabled:opacity-40"
              disabled={!detail.actions.canDownloadReport}
              type="button"
            >
              Download Report
            </button>
            <button
              className="text-xs font-bold uppercase tracking-[1.2px] text-[#00342b] disabled:cursor-not-allowed disabled:opacity-40"
              disabled={!detail.actions.canFlagSession}
              type="button"
            >
              Flag Session
            </button>
          </div>
        </footer>
      </section>
    </main>
  );
}
