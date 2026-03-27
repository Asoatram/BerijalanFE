import type { RiskAlert } from "../types";

const badgeQueueIconUrl = "https://www.figma.com/api/mcp/asset/58d5a0a5-26c6-449e-95e3-3a46368a3b6e";
const shieldLargeIconUrl = "https://www.figma.com/api/mcp/asset/b6e7787c-c64a-48e9-b75d-e68ff1ba4b5b";

type MonitoringSectionProps = {
  badgeQueueCount: number;
  onDismissAlert: () => void;
  onInterveneAlert: () => void;
  riskAlert: RiskAlert | null;
};

export function MonitoringSection({
  badgeQueueCount,
  onDismissAlert,
  onInterveneAlert,
  riskAlert,
}: MonitoringSectionProps) {
  return (
    <section className="grid w-full grid-cols-1 gap-6 xl:grid-cols-4">
      <article className="relative overflow-hidden rounded-[8px] bg-[#004d40] p-8 xl:col-span-2">
        <img alt="" className="pointer-events-none absolute -bottom-10 -right-10 h-[160px] w-[130px]" src={shieldLargeIconUrl} />
        <h3 className="text-3xl font-extrabold tracking-[-1.2px] text-white">Site Security Overview</h3>
        <p className="mt-4 max-w-[460px] text-[14px] leading-[22.75px] text-[#d1fae5]">
          Gate 01 and Gate 04 are currently reporting high traffic volume. Security personnel have been
          dispatched to the Main Entrance for manual verification assistance.
        </p>
        <button className="mt-6 rounded-[2px] bg-white px-6 py-2 text-xs font-bold uppercase tracking-[1.2px] text-[#00342b]" type="button">
          View Live Map
        </button>
      </article>

      <article className="rounded-[8px] border-l-4 border-[#4e2013] bg-white p-8">
        <p className="text-[10px] font-bold uppercase tracking-[1px] text-[#4e2013]">Risk Alert</p>
        <p className="mt-3 text-sm font-medium leading-[17.5px] text-[#191c1d]">
          {riskAlert ? `${riskAlert.title} - ${riskAlert.description}` : "No open risk alerts."}
        </p>
        <p className="mt-3 text-[10px] text-[#707975]">
          {riskAlert ? `Logged: ${riskAlert.relativeTime}` : "System clear"}
        </p>
        <div className="mt-4 flex gap-3 text-xs font-bold">
          <button className="underline text-[#4e2013]" disabled={!riskAlert} onClick={onInterveneAlert} type="button">
            Intervene
          </button>
          <button className="text-[#707975]" disabled={!riskAlert} onClick={onDismissAlert} type="button">
            Dismiss
          </button>
        </div>
      </article>

      <article className="flex flex-col items-center justify-center rounded-[8px] bg-white p-8 text-center">
        <img alt="Print queue" className="h-[27px] w-[30px]" src={badgeQueueIconUrl} />
        <p className="mt-4 text-xs font-bold uppercase tracking-[1.2px] text-[#3f4945]">Print Badge Queue</p>
        <p className="mt-1 text-[32px] font-bold text-[#00342b]">{String(badgeQueueCount).padStart(2, "0")}</p>
      </article>
    </section>
  );
}
