import type { VisitorEntryCopy } from "../types";

type TopBarProps = Pick<VisitorEntryCopy, "brand" | "gateLabel"> & {
  brandShieldIconUrl: string;
};

export function TopBar({ brand, gateLabel, brandShieldIconUrl }: TopBarProps) {
  return (
    <header className="absolute left-0 top-0 z-20 flex h-16 w-full items-center justify-between bg-[#f1f5f9] px-6">
      <div className="flex items-center gap-2">
        <img alt="Brand shield" className="h-5 w-4" src={brandShieldIconUrl} />
        <span className="text-[28px] font-extrabold tracking-[-0.45px] text-[#064e3b] leading-none">
          {brand}
        </span>
      </div>
      <span className="text-sm font-medium text-[#64748b]">{gateLabel}</span>
    </header>
  );
}
