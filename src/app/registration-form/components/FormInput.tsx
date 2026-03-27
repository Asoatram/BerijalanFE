type FormInputProps = {
  label: string;
  placeholder: string;
  iconUrl: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "number";
  inputMode?: "text" | "numeric";
  maxLength?: number;
};

export function FormInput({
  label,
  placeholder,
  iconUrl,
  name,
  value,
  onChange,
  type = "text",
  inputMode,
  maxLength,
}: FormInputProps) {
  return (
    <label className="flex w-full flex-col gap-2">
      <span className="px-1 text-[11px] font-semibold uppercase tracking-[2.2px] text-[#00342b]">
        {label}
      </span>
      <div className="relative h-16 w-full border-b-2 border-transparent bg-[#e7e8e9] px-5">
        <input
          className="h-full w-full bg-transparent pr-8 text-base font-medium text-[#191c1d] outline-none placeholder:text-[rgba(63,73,69,0.4)]"
          inputMode={inputMode}
          maxLength={maxLength}
          name={name}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          type={type}
          value={value}
        />
        <img alt="" aria-hidden className="absolute right-5 top-1/2 h-4 w-4 -translate-y-1/2" src={iconUrl} />
      </div>
    </label>
  );
}
