const defaultIconUrl = "https://www.figma.com/api/mcp/asset/76f9de8c-155a-4099-a27c-f775e9403ab6";
const totalIconUrl = "https://www.figma.com/api/mcp/asset/8cc5173d-1dd9-45b8-9ad7-cba4af90392c";
const riskIconUrl = "https://www.figma.com/api/mcp/asset/96d8e46b-e743-41a2-b962-5a11fea49aee";

type MetricCardsProps = {
  currentlyActive: number;
  highRiskVisitors: number;
  totalVisitorsToday: number;
};

export function MetricCards({ currentlyActive, highRiskVisitors, totalVisitorsToday }: MetricCardsProps) {
  const metrics = [
    { label: "Total Visitors Today", value: String(totalVisitorsToday) },
    { label: "Currently Active", value: String(currentlyActive) },
    { label: "High-Risk Visitors", tone: "alert" as const, value: String(highRiskVisitors).padStart(2, "0") },
  ];

  return (
    <section className="grid w-full grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
      {metrics.map((metric, index) => {
        const iconUrl = metric.tone === "alert" ? riskIconUrl : index === 0 ? totalIconUrl : defaultIconUrl;
        return (
          <article className="rounded-[8px] bg-white p-8" key={metric.label}>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-base font-medium uppercase tracking-[1.6px] text-[#3f4945]">{metric.label}</p>
                <div className="mt-2 flex items-center gap-3">
                  <p className={`text-5xl font-extrabold ${metric.tone === "alert" ? "text-[#4e2013]" : "text-[#00342b]"}`}>
                    {metric.value}
                  </p>
                  {metric.tone === "alert" ? (
                    <span className="rounded-[12px] bg-[#4e2013] px-2 py-1 text-[10px] font-bold uppercase text-white">
                      Urgent
                    </span>
                  ) : null}
                </div>
              </div>
              <img alt="" className="h-[60px] w-[60px]" src={iconUrl} />
            </div>
          </article>
        );
      })}
    </section>
  );
}
