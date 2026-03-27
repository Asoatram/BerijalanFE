type StartCheckInButtonProps = {
  label: string;
  arrowIconUrl: string;
};

export function StartCheckInButton({ label, arrowIconUrl }: StartCheckInButtonProps) {
  return (
    <button
      className="relative flex h-14 w-full items-center justify-center gap-3 rounded-lg text-lg font-bold text-white shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1),0px_4px_6px_-4px_rgba(0,0,0,0.1)]"
      style={{
        backgroundImage:
          "linear-gradient(170.7007583179366deg, rgb(0, 52, 43) 0%, rgb(0, 77, 64) 100%)",
      }}
      type="button"
    >
      <span>{label}</span>
      <img alt="Arrow right" className="h-4 w-4" src={arrowIconUrl} />
    </button>
  );
}
