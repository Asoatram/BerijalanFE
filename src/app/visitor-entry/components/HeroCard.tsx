type HeroCardProps = {
  heroImageUrl: string;
};

export function HeroCard({ heroImageUrl }: HeroCardProps) {
  return (
    <section className="relative flex w-full items-center justify-center pt-0">
      <div className="absolute left-[43px] top-0 h-64 w-64 rounded-xl bg-[rgba(175,239,221,0.3)] opacity-50 blur-[32px]" />

      <div className="relative h-48 w-48 overflow-hidden rounded-xl border-4 border-white p-1 shadow-[0px_25px_50px_-12px_rgba(0,0,0,0.25)]">
        <img alt="Premises entrance" className="h-full w-full rounded-[8px] object-cover" src={heroImageUrl} />
        <div className="absolute inset-0 bg-gradient-to-t from-[rgba(0,52,43,0.4)] to-[rgba(0,52,43,0)]" />
      </div>
    </section>
  );
}
