type PhotoIdentificationCardProps = {
  label: string;
  title: string;
  description: string;
  cameraIconUrl: string;
  fileName?: string;
  onSelectFile: (file: File) => void;
};

export function PhotoIdentificationCard({
  label,
  title,
  description,
  cameraIconUrl,
  fileName,
  onSelectFile,
}: PhotoIdentificationCardProps) {
  return (
    <section className="flex w-full flex-col gap-4 pt-4">
      <span className="px-1 text-[11px] font-semibold uppercase tracking-[2.2px] text-[#00342b]">
        {label}
      </span>

      <label className="flex w-full cursor-pointer flex-col items-center justify-center gap-4 border-2 border-dashed border-[#bfc9c4] bg-white px-2 py-9">
        <input
          accept="image/jpeg,image/png"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) {
              onSelectFile(file);
            }
          }}
          type="file"
        />
        <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-[rgba(0,77,64,0.1)]">
          <img alt="" aria-hidden className="h-[27px] w-[30px]" src={cameraIconUrl} />
        </div>

        <div className="text-center">
          <p className="text-sm font-bold tracking-[-0.35px] text-[#191c1d]">{title}</p>
          <p className="text-[11px] text-[#3f4945]">{fileName ?? description}</p>
        </div>
      </label>
    </section>
  );
}
