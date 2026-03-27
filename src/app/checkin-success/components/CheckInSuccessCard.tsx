import Link from "next/link";
import type { CheckInSuccessCopy } from "../types";

const successIconUrl = "https://www.figma.com/api/mcp/asset/028baace-01d9-49b4-a049-e5dec68bc399";
const timeIconUrl = "https://www.figma.com/api/mcp/asset/c110ded5-5f84-4bbd-b29b-8d8f409a9b8c";
const infoIconUrl = "https://www.figma.com/api/mcp/asset/a2b94776-d1e8-47d1-a94c-94c9e5204605";
const arrowIconUrl = "https://www.figma.com/api/mcp/asset/3c71a5a0-8a69-4d0e-8442-9eb5d61f544f";

type CheckInSuccessCardProps = {
  checkInTimeLabel: string;
  continueHref: string;
  copy: CheckInSuccessCopy;
};

export function CheckInSuccessCard({ checkInTimeLabel, continueHref, copy }: CheckInSuccessCardProps) {
  return (
    <section className="relative w-full max-w-[576px]">
      <div className="pointer-events-none absolute -left-12 -top-12 h-48 w-48 rounded-xl bg-[rgba(175,239,221,0.3)] blur-[32px]" />
      <div className="pointer-events-none absolute -bottom-12 -right-12 h-64 w-64 rounded-xl bg-[rgba(207,230,242,0.2)] blur-[32px]" />

      <div className="relative overflow-hidden rounded-[8px] border border-[rgba(191,201,196,0.35)] bg-white px-6 pb-8 pt-10 shadow-[0px_32px_64px_-12px_rgba(25,28,29,0.06)] sm:px-10 sm:pb-10 sm:pt-12 md:px-[65px] md:pb-[65px]">
        <div className="absolute left-0 right-0 top-0 h-[6px] bg-[#00342b]" />

        <div className="mx-auto flex max-w-[360px] flex-col items-center text-center">
          <div className="rounded-[12px] bg-[#f3f4f5] p-4">
            <img alt="Success" className="h-12 w-12" src={successIconUrl} />
          </div>

          <h1 className="mt-8 text-[44px] font-extrabold leading-[1] tracking-[-1.2px] text-[#191c1d] sm:text-[48px]">
            <span className="block">{copy.titleLines[0]}</span>
            <span className="block">{copy.titleLines[1]}</span>
          </h1>

          <p className="mt-6 text-[18px] leading-7 text-[#3f4945]">{copy.subtitle}</p>

          <div className="mt-6 inline-flex items-center gap-3 rounded-[12px] bg-[#edeeef] px-5 py-[10px]">
            <img alt="Clock" className="h-[11px] w-[11px]" src={timeIconUrl} />
            <p className="text-[14px] font-medium uppercase tracking-[0.35px] text-[#3f4945]">
              {copy.checkinTimePrefix}: {checkInTimeLabel}
            </p>
          </div>
        </div>

        <div className="mx-auto mt-8 w-full max-w-[420px] rounded-[4px] border-l-4 border-[rgba(0,52,43,0.2)] bg-[#f3f4f5] px-6 py-6">
          <div className="flex items-start gap-4">
            <img alt="Info" className="mt-[2px] h-[19px] w-[19px]" src={infoIconUrl} />
            <div>
              <p className="text-[14px] font-semibold uppercase tracking-[0.7px] text-[#00342b]">
                {copy.nextStepLabel}
              </p>
              <div className="mt-[3px] text-[14px] leading-[22.75px] text-[#3f4945]">
                {copy.nextStepLines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            </div>
          </div>
        </div>

        <Link
          className="mx-auto mt-8 flex h-14 w-full max-w-[420px] items-center justify-center gap-2 rounded-[4px] text-[18px] font-bold text-white shadow-[0px_10px_15px_-3px_rgba(0,52,43,0.1),0px_4px_6px_-4px_rgba(0,52,43,0.1)] transition-all hover:brightness-95"
          href={continueHref}
          style={{
            backgroundImage:
              "linear-gradient(172.8433634669391deg, rgb(0, 52, 43) 0%, rgb(0, 77, 64) 100%)",
          }}
        >
          <span>{copy.continueLabel}</span>
          <img alt="Arrow right" className="h-[15px] w-[15px]" src={arrowIconUrl} />
        </Link>
      </div>

      <p className="mt-7 text-center text-[12px] uppercase tracking-[1.2px] text-[rgba(63,73,69,0.6)]">
        {copy.microcopy}
      </p>
    </section>
  );
}
