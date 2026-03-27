import type { ActiveVisitCopy, ActiveVisitData } from "../types";

const nikIconUrl = "https://www.figma.com/api/mcp/asset/ce7c30d0-2d36-4409-b719-6a2704266d14";
const timeIconUrl = "https://www.figma.com/api/mcp/asset/31cda6f5-41c5-4328-94cd-00777737b6d5";
const purposeIconUrl = "https://www.figma.com/api/mcp/asset/567e6b78-6fda-4870-93b4-b7fa7c83c8a9";
const checkoutIconUrl = "https://www.figma.com/api/mcp/asset/59ff7da6-58ae-42c0-9726-5d1a434b1ab4";

type ActiveVisitCardProps = {
  copy: ActiveVisitCopy;
  data: ActiveVisitData;
  isCheckingOut: boolean;
  onCheckout: () => void;
};

type InfoItemProps = {
  iconUrl: string;
  label: string;
  value: string;
};

function InfoItem({ iconUrl, label, value }: InfoItemProps) {
  return (
    <div className="flex items-start gap-4">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[8px] bg-[#e7e8e9]">
        <img alt="" className="h-5 w-5" src={iconUrl} />
      </div>

      <div>
        <p className="text-[11px] font-semibold uppercase leading-[16.5px] tracking-[1.1px] text-[#3f4945]">
          {label}
        </p>
        <p className="mt-1 text-[18px] font-medium leading-7 text-[#191c1d]">{value}</p>
      </div>
    </div>
  );
}

export function ActiveVisitCard({ copy, data, isCheckingOut, onCheckout }: ActiveVisitCardProps) {
  return (
    <section className="w-full max-w-[672px] overflow-hidden rounded-[8px] bg-white shadow-[0px_32px_64px_-12px_rgba(0,52,43,0.08)]">
      <div className="border-b border-[#f3f4f5] px-6 pb-8 pt-8 sm:px-10 sm:pb-10 sm:pt-10 md:px-14 md:pb-[57px] md:pt-[56px]">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase leading-[15px] tracking-[2px] text-[#00342b]">
              {copy.sessionLabel}
            </p>
            <h1 className="mt-[8.5px] text-[38px] font-extrabold leading-[1.05] tracking-[-1.2px] text-[#191c1d] sm:text-[48px]">
              {data.fullName}
            </h1>
          </div>

          <div className="inline-flex h-7 items-center gap-2 self-start rounded-[12px] bg-[#afefdd] px-4">
            <span className="h-2 w-2 rounded-full bg-[#00342b]" />
            <span className="text-[12px] font-bold uppercase leading-4 tracking-[0.6px] text-[#065043]">
              {copy.activeLabel}
            </span>
          </div>
        </div>
      </div>

      <div className="px-6 pb-8 pt-8 sm:px-10 md:px-14 md:pb-14 md:pt-14">
        <div className="grid grid-cols-1 gap-x-12 gap-y-10 md:grid-cols-2">
          <InfoItem iconUrl={nikIconUrl} label={copy.nikLabel} value={data.nik} />
          <InfoItem iconUrl={timeIconUrl} label={copy.checkInTimeLabel} value={data.checkinAtLabel} />
          <div className="md:col-span-2">
            <InfoItem iconUrl={purposeIconUrl} label={copy.purposeLabel} value={data.purpose} />
          </div>
        </div>

        <div className="pt-8 md:pt-10">
          <button
            className="flex h-16 w-full items-center justify-center gap-3 rounded-[8px] text-[18px] font-bold text-white shadow-[0px_20px_25px_-5px_rgba(0,0,0,0.1),0px_8px_10px_-6px_rgba(0,0,0,0.1)] transition-all hover:brightness-95"
            disabled={isCheckingOut}
            onClick={onCheckout}
            style={{
              backgroundImage:
                "linear-gradient(173.48019824834302deg, rgb(0, 52, 43) 0%, rgb(0, 77, 64) 100%)",
            }}
            type="button"
          >
            <img alt="Check out" className="h-[18px] w-[18px]" src={checkoutIconUrl} />
            <span>{isCheckingOut ? "Checking Out..." : copy.checkoutLabel}</span>
          </button>

          <p className="mt-6 text-center text-[11px] uppercase leading-[16.5px] tracking-[1.1px] text-[rgba(63,73,69,0.6)]">
            {copy.checkoutHint}
          </p>
        </div>
      </div>
    </section>
  );
}
