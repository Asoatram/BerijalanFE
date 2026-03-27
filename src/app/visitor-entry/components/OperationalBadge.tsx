type OperationalBadgeProps = {
  label: string;
};

export function OperationalBadge({ label }: OperationalBadgeProps) {
  return (
    <div className="absolute bottom-8 left-0 z-20 flex w-full items-center justify-center px-6">
      <div className="flex items-center gap-3 rounded-xl border border-[rgba(191,201,196,0.2)] bg-[rgba(255,255,255,0.8)] px-[17px] py-[9px] shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] backdrop-blur-[6px]">
        <span className="h-2 w-2 rounded-xl bg-[#94d3c1]" />
        <span className="text-[11px] font-semibold uppercase tracking-[0.55px] text-[#3f4945]">
          {label}
        </span>
      </div>
    </div>
  );
}
