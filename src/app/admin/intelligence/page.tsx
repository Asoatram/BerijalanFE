"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  downloadReportPdf,
  exportDailyReportPdf,
  fetchReportIntelligence,
  fetchReportMetadata,
  fetchReportOverview,
  generateDailyReport,
  getDateInTimezone,
} from "./api";
import type { ReportMetadata, ReportOverview } from "./types";

const REPORT_TIMEZONE = "Asia/Jakarta";

function formatRelativeTime(value: string): string {
  if (!value) {
    return "-";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  const diffMs = Date.now() - date.getTime();
  const diffMinutes = Math.max(Math.round(diffMs / 60000), 0);

  if (diffMinutes < 1) {
    return "just now";
  }

  if (diffMinutes < 60) {
    return `${diffMinutes} min${diffMinutes === 1 ? "" : "s"} ago`;
  }

  const diffHours = Math.round(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`;
  }

  return new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    hour: "2-digit",
    hour12: true,
    minute: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function anomalyStyles(severity: string): { badge: string; border: string } {
  if (severity === "HIGH") {
    return {
      badge: "bg-[#fde8e8] text-[#9b1c1c]",
      border: "border-[#dc2626]",
    };
  }

  if (severity === "MEDIUM") {
    return {
      badge: "bg-[#fff4e5] text-[#8a4b08]",
      border: "border-[#f59e0b]",
    };
  }

  if (severity === "LOW") {
    return {
      badge: "bg-[#e7f8ef] text-[#065f46]",
      border: "border-[#059669]",
    };
  }

  return {
    badge: "bg-[#f1f5f9] text-[#334155]",
    border: "border-[#94a3b8]",
  };
}

export default function AdminIntelligencePage() {
  const [overview, setOverview] = useState<ReportOverview | null>(null);
  const [metadata, setMetadata] = useState<ReportMetadata | null>(null);
  const [dailyPatterns, setDailyPatterns] = useState<string>("");
  const [anomalies, setAnomalies] = useState<{ description: string; severity: string }[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const date = useMemo(() => getDateInTimezone(REPORT_TIMEZONE), []);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const [overviewData, intelligenceData, metadataData] = await Promise.all([
        fetchReportOverview(date, REPORT_TIMEZONE),
        fetchReportIntelligence(date, REPORT_TIMEZONE),
        fetchReportMetadata(date, REPORT_TIMEZONE),
      ]);

      setOverview(overviewData);
      setMetadata(metadataData);
      setDailyPatterns(intelligenceData.dailyPatterns);
      setAnomalies(intelligenceData.notableAnomalies);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Failed to load intelligence report");
    } finally {
      setIsLoading(false);
    }
  }, [date]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const metadataRows = useMemo(() => {
    return [
      { label: "Author", value: metadata?.author ?? "-" },
      {
        label: "Data Sources",
        value: metadata?.dataSources?.length ? metadata.dataSources.join(", ") : "-",
      },
      {
        label: "Confidence Score",
        value: `${(metadata?.confidenceScore ?? 0).toFixed(1)}%`,
      },
      { label: "Last Sync", value: formatRelativeTime(metadata?.lastSyncAt ?? "") },
    ];
  }, [metadata]);

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    setActionMessage(null);
    setErrorMessage(null);

    try {
      const result = await generateDailyReport(date, REPORT_TIMEZONE);
      await loadData();
      setActionMessage(`Report generated (${result.status || "READY"}).`);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Failed to generate report");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExportPdf = async () => {
    setIsExporting(true);
    setActionMessage(null);
    setErrorMessage(null);

    try {
      const result = await exportDailyReportPdf(date, REPORT_TIMEZONE);
      if (result.downloadUrl) {
        await downloadReportPdf(result.downloadUrl);
        setActionMessage("PDF downloaded.");
      } else {
        setActionMessage("PDF export generated, but no download URL was returned.");
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Failed to export PDF");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <main className="min-h-[calc(100vh-80px)] bg-[#f8f9fa]">
      <section className="mx-auto flex w-full max-w-[1600px] flex-col gap-8 px-4 pb-14 pt-8 sm:px-6 lg:gap-10 lg:px-16 lg:pt-12">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="font-title text-3xl font-extrabold tracking-[-0.9px] text-[#00342b] sm:text-4xl">
              {overview?.title ?? "Daily Security Intelligence"}
            </h1>
            <p className="mt-2 text-base text-[#4c616c] sm:text-lg">
              {overview?.subtitle ?? `Comprehensive insights for ${date}`}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              className="h-12 rounded-[4px] bg-[#e7e8e9] px-6 text-sm font-semibold text-[#00342b] transition-colors hover:bg-[#d8dcde] disabled:cursor-not-allowed disabled:opacity-50"
              disabled={isLoading || isGenerating || isExporting}
              onClick={() => void handleGenerateReport()}
              type="button"
            >
              {isGenerating ? "Generating..." : "Generate Report"}
            </button>
            <button
              className="h-12 rounded-[4px] bg-[#00342b] px-8 text-sm font-semibold text-white shadow-[0px_10px_15px_-3px_rgba(0,52,43,0.1),0px_4px_6px_-4px_rgba(0,52,43,0.1)] transition-colors hover:bg-[#012a22] disabled:cursor-not-allowed disabled:opacity-50"
              disabled={isLoading || isGenerating || isExporting}
              onClick={() => void handleExportPdf()}
              type="button"
            >
              {isExporting ? "Exporting..." : "Export as PDF"}
            </button>
          </div>
        </div>

        {isLoading ? <p className="text-sm text-[#3f4945]">Loading intelligence report...</p> : null}
        {errorMessage ? (
          <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{errorMessage}</p>
        ) : null}
        {actionMessage ? (
          <p className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            {actionMessage}
          </p>
        ) : null}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 xl:gap-8">
          <article className="rounded-[8px] bg-white p-8">
            <p className="text-xs font-bold uppercase tracking-[1.2px] text-[#64748b]">Total Visitors</p>
            <div className="mt-6 flex items-center gap-3">
              <span className="font-title text-5xl font-extrabold leading-none text-[#00342b]">
                {String(overview?.summary.totalVisitors ?? 0)}
              </span>
              <span className="text-sm font-bold text-[#191c1d]">
                +{String(overview?.summary.totalVisitorsChangePct ?? 0)}%
              </span>
            </div>
          </article>
          <article className="rounded-[8px] bg-white p-8">
            <p className="text-xs font-bold uppercase tracking-[1.2px] text-[#64748b]">Peak Traffic Window</p>
            <p className="font-title mt-6 text-3xl font-extrabold text-[#00342b]">
              {overview?.summary.peakTrafficWindow ?? "-"}
            </p>
            <p className="mt-1 text-sm text-[#94a3b8]">{String(overview?.summary.peakWindowSharePct ?? 0)}% of daily volume</p>
          </article>
          <article className="rounded-[8px] bg-white p-8 md:col-span-2 xl:col-span-1">
            <p className="text-xs font-bold uppercase tracking-[1.2px] text-[#64748b]">Alerts Triggered</p>
            <div className="mt-6 flex items-end gap-2">
              <span className="font-title text-5xl font-extrabold leading-none text-[#4e2013]">
                {String(overview?.summary.alertsTriggered ?? 0).padStart(2, "0")}
              </span>
              <span className="pb-1 text-sm font-medium text-[#693527]">
                {overview?.summary.alertsResolutionStatus ?? "-"}
              </span>
            </div>
          </article>
        </div>

        <div className="grid grid-cols-1 gap-6 pt-2 lg:grid-cols-12 lg:gap-10">
          <section className="rounded-[8px] border border-[#f1f5f9] bg-white p-6 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] sm:p-8 lg:col-span-8 xl:p-12">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#afefdd] text-sm font-extrabold text-[#00342b]">
                AI
              </span>
              <h2 className="font-title text-2xl font-bold text-[#00342b]">Intelligence Narrative</h2>
            </div>

            <div className="mt-10 space-y-10">
              <article>
                <h3 className="font-title border-l-4 border-[#00342b] pl-5 text-sm font-bold uppercase tracking-[0.35px] text-[#00342b]">
                  Daily Patterns
                </h3>
                <p className="mt-4 text-base leading-[26px] text-[#3f4945]">
                  {dailyPatterns || "No daily pattern narrative generated."}
                </p>
              </article>

              <article>
                <h3 className="font-title border-l-4 border-[#4e2013] pl-5 text-sm font-bold uppercase tracking-[0.35px] text-[#4e2013]">
                  Notable Anomalies
                </h3>
                <div className="mt-4 space-y-4">
                  {anomalies.length ? (
                    anomalies.map((item, index) => {
                      const styles = anomalyStyles(item.severity);
                      return (
                        <div className={`rounded-[4px] border-l-4 bg-[#f3f4f5] p-6 ${styles.border}`} key={`${item.severity}-${index}`}>
                          <p className="mb-3">
                            <span className={`rounded px-2 py-1 text-xs font-bold uppercase tracking-[0.35px] ${styles.badge}`}>
                              {item.severity}
                            </span>
                          </p>
                          <p className="text-base leading-[26px] text-[#3f4945]">{item.description}</p>
                        </div>
                      );
                    })
                  ) : (
                    <div className="rounded-[4px] bg-[#f3f4f5] p-6">
                      <p className="text-base leading-[26px] text-[#3f4945]">No anomalies detected for this date.</p>
                    </div>
                  )}
                </div>
              </article>
            </div>
          </section>

          <aside className="space-y-6 lg:col-span-4">
            <section className="rounded-[8px] bg-[#004d40] p-8">
              <h3 className="font-title text-2xl font-bold text-white">Report Metadata</h3>
              <div className="mt-5 space-y-4">
                {metadataRows.map((row) => (
                  <div
                    className="flex items-center justify-between border-b border-[rgba(0,52,43,0.45)] pb-2 last:border-b-0"
                    key={row.label}
                  >
                    <span className="text-sm text-white/90">{row.label}</span>
                    <span className="text-sm font-bold text-white">{row.value}</span>
                  </div>
                ))}
              </div>
            </section>

          </aside>
        </div>
      </section>

      <footer className="border-t border-[#e2e8f0] bg-[#f8fafc] px-4 py-8 sm:px-6 lg:px-16">
        <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 text-xs uppercase tracking-[0.3px] text-[#94a3b8] lg:flex-row lg:items-center lg:justify-between">
          <p>© 2024 Digital Concierge Security. System Status: All Systems Operational.</p>
          <div className="flex flex-wrap gap-4 sm:gap-8">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Security Whitepaper</span>
            <span>Contact Support</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
