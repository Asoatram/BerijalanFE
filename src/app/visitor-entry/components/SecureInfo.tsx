type SecureInfoProps = {
  secureEntryLabel: string;
  policyLines: string[];
  shieldSmallIconUrl: string;
};

export function SecureInfo({
  secureEntryLabel,
  policyLines,
  shieldSmallIconUrl,
}: SecureInfoProps) {
  return (
    <section className="flex w-full flex-col items-center gap-2">
      <div className="flex items-center gap-2">
        <img alt="Shield" className="h-[11.667px] w-[9.333px]" src={shieldSmallIconUrl} />
        <span className="text-xs uppercase tracking-[1.2px] text-[rgba(63,73,69,0.6)]">
          {secureEntryLabel}
        </span>
      </div>

      <div className="max-w-[200px] px-[4.2px] text-center text-[10px] leading-[12.5px] text-[#707975]">
        {policyLines.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
    </section>
  );
}
