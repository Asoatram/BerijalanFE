type DropdownInputProps = {
  label: string;
  placeholder: string;
  iconUrl: string;
  name: string;
  options: Array<{ label: string; value: string }>;
  value: string;
  onChange: (value: string) => void;
};

export function DropdownInput({
  label,
  placeholder,
  iconUrl,
  name,
  options,
  value,
  onChange,
}: DropdownInputProps) {
  return (
    <label className="flex w-full flex-col gap-2">
      <span className="px-1 text-[11px] font-semibold uppercase tracking-[2.2px] text-[#00342b]">
        {label}
      </span>
      <div className="relative h-16 w-full border-b-2 border-transparent bg-[#e7e8e9] px-5">
        <select
          className="h-full w-full appearance-none bg-transparent pr-8 text-base font-medium text-[#191c1d] outline-none"
          name={name}
          onChange={(event) => onChange(event.target.value)}
          value={value}
        >
          <option disabled value="">
            {placeholder}
          </option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <img alt="" aria-hidden className="absolute right-5 top-1/2 h-[7.4px] w-3 -translate-y-1/2" src={iconUrl} />
      </div>
    </label>
  );
}
