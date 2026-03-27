type BottomCheckInBarProps = {
  label: string;
  arrowIconUrl: string;
  disabled?: boolean;
  formId: string;
  loading?: boolean;
};

export function BottomCheckInBar({
  label,
  arrowIconUrl,
  disabled = false,
  formId,
  loading = false,
}: BottomCheckInBarProps) {
  return (
    <div className="sticky bottom-0 left-0 z-20 mt-auto w-full bg-[rgba(255,255,255,0.9)] px-4 pb-6 pt-4 backdrop-blur-[12px] sm:px-6 lg:px-10">
      <button
        className="relative flex h-14 w-full items-center justify-center gap-3 rounded-lg bg-[#00342b] shadow-[0px_25px_50px_-12px_rgba(0,0,0,0.25)] disabled:cursor-not-allowed disabled:opacity-60"
        disabled={disabled}
        form={formId}
        type="submit"
      >
        <span className="text-sm font-bold uppercase tracking-[1.4px] text-white">
          {loading ? "Submitting..." : label}
        </span>
        <img alt="" aria-hidden className="h-4 w-4" src={arrowIconUrl} />
      </button>
    </div>
  );
}
